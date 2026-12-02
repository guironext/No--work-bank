import "server-only";

import { connection } from "next/server";
import type { MarketKind, Prisma } from "./generated/prisma/client";
import { db } from "./db";
import { MARKET_KINDS } from "./market-constants";

function like(value: string) {
  return value.replace(/[%_]/g, "").slice(0, 80);
}

const ownerSelect = {
  id: true,
  firstName: true,
  lastName: true,
  city: true,
  marketProvider: { select: { name: true } },
} as const;

type NamedMember = {
  firstName: string;
  lastName: string;
  marketProvider?: { name: string } | null;
};

export function displayName(member: NamedMember) {
  return member.marketProvider?.name || `${member.firstName} ${member.lastName}`.trim();
}

export type MarketFilters = {
  kind?: string;
  q?: string;
  city?: string;
  sector?: string;
  status?: string;
};

const marketCardSelect = {
  id: true,
  kind: true,
  title: true,
  description: true,
  sector: true,
  city: true,
  budget: true,
  currency: true,
  deadline: true,
  status: true,
  createdAt: true,
  owner: { select: ownerSelect },
  _count: { select: { bids: true } },
} satisfies Prisma.MarketSelect;

export async function listMarkets(filters: MarketFilters = {}) {
  await connection();
  const where: Prisma.MarketWhereInput[] = [{ hiddenAt: null }];
  if (filters.kind && (MARKET_KINDS as readonly string[]).includes(filters.kind)) {
    where.push({ kind: filters.kind as MarketKind });
  }
  if (filters.status === "ouvert" || filters.status === "attribue" || filters.status === "clos") {
    where.push({ status: filters.status });
  }
  if (filters.q) {
    const pattern = like(filters.q);
    where.push({
      OR: [
        { title: { contains: pattern, mode: "insensitive" } },
        { description: { contains: pattern, mode: "insensitive" } },
        { sector: { contains: pattern, mode: "insensitive" } },
        { city: { contains: pattern, mode: "insensitive" } },
      ],
    });
  }
  if (filters.city) where.push({ city: { contains: like(filters.city), mode: "insensitive" } });
  if (filters.sector) where.push({ sector: { contains: like(filters.sector), mode: "insensitive" } });

  return db.market.findMany({
    where: { AND: where },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 60,
    select: marketCardSelect,
  });
}

export async function listLatestOpenMarkets(take = 3) {
  await connection();
  return db.market.findMany({
    where: { hiddenAt: null, status: "ouvert" },
    orderBy: { createdAt: "desc" },
    take,
    select: marketCardSelect,
  });
}

export async function marketStats() {
  await connection();
  const [open, awarded, providers] = await Promise.all([
    db.market.count({ where: { hiddenAt: null, status: "ouvert" } }),
    db.market.count({ where: { hiddenAt: null, status: "attribue" } }),
    db.marketProvider.count(),
  ]);
  return { open, awarded, providers };
}

export async function getMarket(id: string) {
  await connection();
  if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id)) return null;
  return db.market.findUnique({
    where: { id },
    include: {
      owner: { select: ownerSelect },
      _count: { select: { bids: true } },
    },
  });
}

export async function getMyBid(marketId: string, bidderId: string) {
  return db.marketBid.findUnique({
    where: { marketId_bidderId: { marketId, bidderId } },
    include: { review: true },
  });
}

export async function listBidsForMarket(marketId: string) {
  const bids = await db.marketBid.findMany({
    where: { marketId },
    orderBy: { createdAt: "asc" },
    include: {
      bidder: { select: { ...ownerSelect, email: true, phone: true } },
      review: true,
    },
  });
  const ratings = await providerRatings(bids.map((bid) => bid.bidderId));
  return bids.map((bid) => ({ ...bid, rating: ratings.get(bid.bidderId) ?? null }));
}

export async function listMyMarkets(ownerId: string) {
  await connection();
  return db.market.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
    select: { ...marketCardSelect, hiddenAt: true, awardedBidId: true },
  });
}

export async function listMyBids(bidderId: string) {
  await connection();
  return db.marketBid.findMany({
    where: { bidderId },
    orderBy: { updatedAt: "desc" },
    include: {
      market: { select: { id: true, title: true, kind: true, status: true, owner: { select: ownerSelect } } },
      review: true,
    },
  });
}

/** Marchés obtenus par le membre (offre retenue), pour le suivi. */
export async function listWonMarkets(bidderId: string) {
  await connection();
  return db.marketBid.findMany({
    where: { bidderId, status: "retenue" },
    orderBy: { updatedAt: "desc" },
    include: {
      market: { select: { id: true, title: true, kind: true, awardedAt: true, owner: { select: ownerSelect } } },
      review: true,
    },
  });
}

/** Marchés attribués par le membre, pour suivi et évaluation du prestataire. */
export async function listAwardedByOwner(ownerId: string) {
  await connection();
  return db.marketBid.findMany({
    where: { status: "retenue", market: { ownerId } },
    orderBy: { updatedAt: "desc" },
    include: {
      market: { select: { id: true, title: true, kind: true, awardedAt: true } },
      bidder: { select: ownerSelect },
      review: true,
    },
  });
}

export async function getMyProvider(memberId: string) {
  return db.marketProvider.findUnique({ where: { memberId } });
}

export async function providerRatings(memberIds: string[]) {
  const map = new Map<string, { average: number; count: number }>();
  if (memberIds.length === 0) return map;
  const rows = await db.marketReview.groupBy({
    by: ["providerId"],
    where: { providerId: { in: memberIds } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  for (const row of rows) {
    map.set(row.providerId, { average: row._avg.rating ?? 0, count: row._count._all });
  }
  return map;
}

export type ProviderFilters = { q?: string; kind?: string; city?: string; sector?: string };

export async function listProviders(filters: ProviderFilters = {}) {
  await connection();
  const where: Prisma.MarketProviderWhereInput[] = [{ member: { deletionRequestedAt: null } }];
  if (filters.kind === "fournisseur") where.push({ isSupplier: true });
  if (filters.kind === "sous_traitant") where.push({ isSubcontractor: true });
  if (filters.q) {
    const pattern = like(filters.q);
    where.push({
      OR: [
        { name: { contains: pattern, mode: "insensitive" } },
        { description: { contains: pattern, mode: "insensitive" } },
        { sector: { contains: pattern, mode: "insensitive" } },
      ],
    });
  }
  if (filters.city) where.push({ city: { contains: like(filters.city), mode: "insensitive" } });
  if (filters.sector) where.push({ sector: { contains: like(filters.sector), mode: "insensitive" } });

  const providers = await db.marketProvider.findMany({
    where: { AND: where },
    orderBy: { updatedAt: "desc" },
    take: 60,
  });
  const ratings = await providerRatings(providers.map((provider) => provider.memberId));
  return providers
    .map((provider) => ({ ...provider, rating: ratings.get(provider.memberId) ?? null }))
    .sort((a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0));
}

export async function listMarketsForManager() {
  await connection();
  return db.market.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { ...marketCardSelect, hiddenAt: true },
  });
}
