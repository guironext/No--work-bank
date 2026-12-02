import "server-only";

import { connection } from "next/server";
import type { InvestStage, Prisma } from "./generated/prisma/client";
import { db } from "./db";
import { STAGES } from "./invest-constants";

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

function like(value: string) {
  return value.replace(/[%_]/g, "").slice(0, 80);
}

const personSelect = { id: true, firstName: true, lastName: true } as const;

export function personName(member: { firstName: string; lastName: string }) {
  return `${member.firstName} ${member.lastName}`.trim();
}

const projectCardSelect = {
  id: true,
  title: true,
  summary: true,
  sector: true,
  city: true,
  stage: true,
  needType: true,
  needAmount: true,
  currency: true,
  status: true,
  validatedAt: true,
  createdAt: true,
  owner: { select: personSelect },
} satisfies Prisma.InvestProjectSelect;

export type ProjectFilters = { q?: string; sector?: string; stage?: string; city?: string };

export async function listPublicProjects(filters: ProjectFilters = {}) {
  await connection();
  const where: Prisma.InvestProjectWhereInput[] = [{ validatedAt: { not: null } }];
  if (filters.stage && (STAGES as readonly string[]).includes(filters.stage)) {
    where.push({ stage: filters.stage as InvestStage });
  }
  if (filters.q) {
    const pattern = like(filters.q);
    where.push({
      OR: [
        { title: { contains: pattern, mode: "insensitive" } },
        { summary: { contains: pattern, mode: "insensitive" } },
        { sector: { contains: pattern, mode: "insensitive" } },
      ],
    });
  }
  if (filters.sector) where.push({ sector: { contains: like(filters.sector), mode: "insensitive" } });
  if (filters.city) where.push({ city: { contains: like(filters.city), mode: "insensitive" } });
  return db.investProject.findMany({
    where: { AND: where },
    orderBy: [{ status: "asc" }, { validatedAt: "desc" }],
    take: 60,
    select: projectCardSelect,
  });
}

export async function listLatestProjects(take = 3) {
  await connection();
  return db.investProject.findMany({
    where: { validatedAt: { not: null }, status: "ouvert" },
    orderBy: { validatedAt: "desc" },
    take,
    select: projectCardSelect,
  });
}

export async function investStats() {
  await connection();
  const [projects, investors, partnerships] = await Promise.all([
    db.investProject.count({ where: { validatedAt: { not: null }, status: "ouvert" } }),
    db.investorProfile.count({ where: { validatedAt: { not: null } } }),
    db.investIntro.count({ where: { status: "conclu" } }),
  ]);
  return { projects, investors, partnerships };
}

export async function getProject(id: string) {
  await connection();
  if (!UUID.test(id)) return null;
  return db.investProject.findUnique({
    where: { id },
    include: { owner: { select: personSelect }, _count: { select: { intros: true } } },
  });
}

export async function getIntroFor(projectId: string, investorId: string) {
  return db.investIntro.findUnique({ where: { projectId_investorId: { projectId, investorId } } });
}

export async function listIntrosForProject(projectId: string) {
  return db.investIntro.findMany({
    where: { projectId },
    orderBy: { updatedAt: "desc" },
    include: {
      investor: { select: { ...personSelect, investorProfile: { select: { name: true, kind: true } } } },
    },
  });
}

export async function getIntro(id: string) {
  await connection();
  if (!UUID.test(id)) return null;
  return db.investIntro.findUnique({
    where: { id },
    include: {
      project: { include: { owner: { select: personSelect } } },
      investor: { select: { ...personSelect, email: true, investorProfile: { select: { name: true, kind: true, contact: true } } } },
      messages: { orderBy: { createdAt: "asc" }, include: { author: { select: personSelect } } },
      meetings: { orderBy: { scheduledAt: "asc" } },
    },
  });
}

export async function listMyProjects(ownerId: string) {
  await connection();
  return db.investProject.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
    select: { ...projectCardSelect, _count: { select: { intros: true } } },
  });
}

/** Mises en relation où le membre est porteur ou investisseur. */
export async function listMyIntros(memberId: string) {
  await connection();
  return db.investIntro.findMany({
    where: { OR: [{ investorId: memberId }, { project: { ownerId: memberId } }] },
    orderBy: { updatedAt: "desc" },
    include: {
      project: { select: { id: true, title: true, ownerId: true, owner: { select: personSelect } } },
      investor: { select: { ...personSelect, investorProfile: { select: { name: true } } } },
      meetings: { where: { status: { not: "annulee" }, scheduledAt: { gte: new Date() } }, orderBy: { scheduledAt: "asc" }, take: 1 },
    },
  });
}

export async function getMyInvestorProfile(memberId: string) {
  return db.investorProfile.findUnique({ where: { memberId } });
}

export type InvestorFilters = { q?: string; kind?: string; sector?: string };

export async function listPublicInvestors(filters: InvestorFilters = {}) {
  await connection();
  const where: Prisma.InvestorProfileWhereInput[] = [{ validatedAt: { not: null } }];
  if (filters.kind) where.push({ kind: filters.kind as never });
  if (filters.q) {
    const pattern = like(filters.q);
    where.push({
      OR: [
        { name: { contains: pattern, mode: "insensitive" } },
        { description: { contains: pattern, mode: "insensitive" } },
        { sectors: { contains: pattern, mode: "insensitive" } },
      ],
    });
  }
  if (filters.sector) where.push({ sectors: { contains: like(filters.sector), mode: "insensitive" } });
  return db.investorProfile.findMany({ where: { AND: where }, orderBy: { validatedAt: "desc" }, take: 60 });
}

export async function listForManager() {
  await connection();
  const [projects, investors] = await Promise.all([
    db.investProject.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      select: { ...projectCardSelect, _count: { select: { intros: true } } },
    }),
    db.investorProfile.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { member: { select: personSelect } },
    }),
  ]);
  return { projects, investors };
}
