"use server";

import { revalidatePath } from "next/cache";
import type { MarketKind } from "./generated/prisma/client";
import { db } from "./db";
import { done, fail, integer, text } from "./http";
import { canTrade, isPast, MARKET_KINDS } from "./market-constants";
import { requireMember } from "./member";
import { audit, notify } from "./notify";

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const SPACE = "/marches/mon-espace";

function refresh(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

function uuid(form: FormData, key: string) {
  const value = text(form, key, 40);
  return UUID.test(value) ? value : "";
}

function webUrl(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "invalid";
  } catch {
    return "invalid";
  }
}

function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function trader(path: string) {
  const member = await requireMember();
  if (!canTrade(member)) {
    fail(path, "Votre type de compte ne permet pas de publier ou de répondre à un marché.");
  }
  return member;
}

export async function publishMarket(formData: FormData) {
  const path = "/marches/publier";
  const member = await trader(path);

  const kind = text(formData, "kind", 30) as MarketKind;
  const title = text(formData, "title", 140);
  const description = text(formData, "description", 4000);
  const specs = text(formData, "specs", 8000);
  const specsUrl = webUrl(text(formData, "specsUrl", 400));
  const sector = text(formData, "sector", 80);
  const city = text(formData, "city", 80);
  const quantity = text(formData, "quantity", 120);
  const budget = integer(formData, "budget");
  const deadline = parseDate(text(formData, "deadline", 10));

  if (!(MARKET_KINDS as readonly string[]).includes(kind)) fail(path, "Choisissez le type de marché.");
  if (title.length < 5) fail(path, "Donnez un titre d’au moins 5 caractères.");
  if (description.length < 20) fail(path, "Décrivez le besoin en quelques phrases (20 caractères minimum).");
  if (specsUrl === "invalid") fail(path, "Le lien du cahier des charges doit commencer par https://");
  if (budget !== null && budget < 0) fail(path, "Le budget doit être positif.");
  if (deadline && isPast(deadline)) fail(path, "La date limite est déjà passée.");

  const market = await db.market.create({
    data: {
      ownerId: member.id,
      kind,
      title,
      description,
      specs: specs || null,
      specsUrl,
      sector: sector || null,
      city: city || null,
      countryCode: member.countryCode,
      quantity: quantity || null,
      budget,
      deadline,
    },
  });
  await audit(member.id, "market_published", "market", market.id);
  refresh("/marches", "/", SPACE);
  done(`/marches/${market.id}`, "Votre marché est publié.");
}

export async function saveBid(formData: FormData) {
  const marketId = uuid(formData, "marketId");
  const path = `/marches/${marketId}`;
  if (!marketId) fail("/marches", "Ce marché est introuvable.");
  const member = await trader(path);

  const market = await db.market.findUnique({ where: { id: marketId } });
  if (!market || market.hiddenAt) fail("/marches", "Ce marché est introuvable.");
  if (market.ownerId === member.id) fail(path, "Vous ne pouvez pas répondre à votre propre marché.");
  if (market.status !== "ouvert" || isPast(market.deadline)) fail(path, "Ce marché n’accepte plus de soumissions.");

  const message = text(formData, "message", 4000);
  const delay = text(formData, "delay", 120);
  const amount = integer(formData, "amount");
  const documentUrl = webUrl(text(formData, "documentUrl", 400));
  if (message.length < 20) fail(path, "Présentez votre offre en quelques phrases (20 caractères minimum).");
  if (amount !== null && amount < 0) fail(path, "Le montant doit être positif.");
  if (documentUrl === "invalid") fail(path, "Le lien du document doit commencer par https://");

  const existing = await db.marketBid.findUnique({
    where: { marketId_bidderId: { marketId, bidderId: member.id } },
  });
  if (existing && (existing.status === "retenue" || existing.status === "refusee")) {
    fail(path, "Votre réponse a déjà été traitée et ne peut plus être modifiée.");
  }

  const data = { amount, delay: delay || null, message, documentUrl, status: "soumise" as const };
  if (existing) {
    await db.marketBid.update({ where: { id: existing.id }, data });
  } else {
    await db.marketBid.create({ data: { ...data, marketId, bidderId: member.id } });
    await notify(
      market.ownerId,
      "Nouvelle soumission",
      `Une réponse a été déposée pour « ${market.title} ».`,
      path,
    );
  }
  refresh(path, SPACE);
  done(path, existing ? "Votre soumission est mise à jour." : "Votre soumission est déposée.");
}

export async function withdrawBid(formData: FormData) {
  const member = await requireMember();
  const bidId = uuid(formData, "bidId");
  const bid = bidId ? await db.marketBid.findUnique({ where: { id: bidId } }) : null;
  if (!bid || bid.bidderId !== member.id) fail(SPACE, "Cette soumission est introuvable.");
  if (bid.status === "retenue") fail(SPACE, "Une offre retenue ne peut pas être retirée.");
  await db.marketBid.update({ where: { id: bid.id }, data: { status: "retiree" } });
  refresh(`/marches/${bid.marketId}`, SPACE);
  done(SPACE, "Soumission retirée.");
}

async function ownedBid(bidId: string) {
  const member = await requireMember();
  const bid = bidId
    ? await db.marketBid.findUnique({ where: { id: bidId }, include: { market: true } })
    : null;
  if (!bid || bid.market.ownerId !== member.id) fail(SPACE, "Cette réponse est introuvable.");
  return { member, bid };
}

export async function setBidStatus(formData: FormData) {
  const { bid } = await ownedBid(uuid(formData, "bidId"));
  const path = `/marches/${bid.marketId}`;
  const status = text(formData, "status", 20);
  if (status !== "en_etude" && status !== "refusee") fail(path, "Statut invalide.");
  if (bid.status === "retenue" || bid.status === "retiree") fail(path, "Cette réponse ne peut plus être modifiée.");
  await db.marketBid.update({ where: { id: bid.id }, data: { status } });
  await notify(
    bid.bidderId,
    status === "refusee" ? "Réponse non retenue" : "Réponse en étude",
    status === "refusee"
      ? `Votre réponse pour « ${bid.market.title} » n’a pas été retenue.`
      : `Votre réponse pour « ${bid.market.title} » est à l’étude.`,
    path,
  );
  refresh(path, SPACE);
  done(path, status === "refusee" ? "Réponse refusée." : "Réponse mise en étude.");
}

export async function awardBid(formData: FormData) {
  const { member, bid } = await ownedBid(uuid(formData, "bidId"));
  const path = `/marches/${bid.marketId}`;
  if (bid.market.status !== "ouvert") fail(path, "Ce marché est déjà attribué ou clos.");
  if (bid.status === "retiree" || bid.status === "refusee") fail(path, "Cette réponse n’est plus disponible.");

  await db.$transaction([
    db.marketBid.update({ where: { id: bid.id }, data: { status: "retenue", progress: "en_cours" } }),
    db.marketBid.updateMany({
      where: { marketId: bid.marketId, id: { not: bid.id }, status: { in: ["soumise", "en_etude"] } },
      data: { status: "refusee" },
    }),
    db.market.update({
      where: { id: bid.marketId },
      data: { status: "attribue", awardedBidId: bid.id, awardedAt: new Date() },
    }),
  ]);
  await audit(member.id, "market_awarded", "market", bid.marketId);
  await notify(
    bid.bidderId,
    "Marché obtenu",
    `Félicitations, votre offre est retenue pour « ${bid.market.title} ».`,
    SPACE,
  );
  refresh(path, "/marches", "/", SPACE);
  done(path, "Marché attribué.");
}

export async function closeMarket(formData: FormData) {
  const member = await requireMember();
  const marketId = uuid(formData, "marketId");
  const market = marketId ? await db.market.findUnique({ where: { id: marketId } }) : null;
  if (!market || market.ownerId !== member.id) fail(SPACE, "Ce marché est introuvable.");
  if (market.status === "ouvert") {
    await db.market.update({ where: { id: market.id }, data: { status: "clos" } });
    await db.marketBid.updateMany({
      where: { marketId: market.id, status: { in: ["soumise", "en_etude"] } },
      data: { status: "refusee" },
    });
  }
  refresh(`/marches/${market.id}`, "/marches", "/", SPACE);
  done(`/marches/${market.id}`, "Marché clos.");
}

export async function setProgress(formData: FormData) {
  const member = await requireMember();
  const bidId = uuid(formData, "bidId");
  const bid = bidId
    ? await db.marketBid.findUnique({ where: { id: bidId }, include: { market: true } })
    : null;
  if (!bid || bid.status !== "retenue") fail(SPACE, "Ce marché n’est pas en cours d’exécution.");
  const progress = text(formData, "progress", 20);
  if (progress !== "en_cours" && progress !== "livre" && progress !== "termine") fail(SPACE, "Étape invalide.");

  const isOwner = bid.market.ownerId === member.id;
  const isProvider = bid.bidderId === member.id;
  if (!isOwner && !isProvider) fail(SPACE, "Action non autorisée.");
  if (!isOwner && progress === "termine") fail(SPACE, "Seul le donneur d’ordre peut clôturer le marché.");

  await db.marketBid.update({ where: { id: bid.id }, data: { progress } });
  await notify(
    isOwner ? bid.bidderId : bid.market.ownerId,
    "Suivi du marché",
    `« ${bid.market.title} » : étape « ${progress === "livre" ? "livré" : progress === "termine" ? "terminé" : "en cours"} ».`,
    SPACE,
  );
  refresh(SPACE);
  done(SPACE, "Suivi mis à jour.");
}

export async function reviewProvider(formData: FormData) {
  const { member, bid } = await ownedBid(uuid(formData, "bidId"));
  if (bid.status !== "retenue") fail(SPACE, "Seul un prestataire retenu peut être évalué.");
  const rating = integer(formData, "rating");
  const comment = text(formData, "comment", 1000);
  if (rating === null || rating < 1 || rating > 5) fail(SPACE, "Choisissez une note de 1 à 5.");

  await db.marketReview.upsert({
    where: { bidId: bid.id },
    create: { bidId: bid.id, reviewerId: member.id, providerId: bid.bidderId, rating, comment: comment || null },
    update: { rating, comment: comment || null },
  });
  await notify(bid.bidderId, "Nouvelle évaluation", `Vous avez reçu une note de ${rating}/5 pour « ${bid.market.title} ».`, SPACE);
  refresh(SPACE, "/marches/prestataires");
  done(SPACE, "Évaluation enregistrée.");
}

export async function saveProvider(formData: FormData) {
  const member = await trader(SPACE);
  const name = text(formData, "name", 120);
  const description = text(formData, "description", 2000);
  const sector = text(formData, "sector", 80);
  const city = text(formData, "city", 80);
  const contact = text(formData, "contact", 200);
  const isSupplier = formData.get("isSupplier") === "on";
  const isSubcontractor = formData.get("isSubcontractor") === "on";

  if (name.length < 2) fail(SPACE, "Indiquez le nom de votre structure.");
  if (description.length < 20) fail(SPACE, "Présentez votre activité en quelques phrases (20 caractères minimum).");
  if (!isSupplier && !isSubcontractor) fail(SPACE, "Cochez fournisseur et/ou sous-traitant.");

  const data = {
    name,
    description,
    sector: sector || null,
    city: city || null,
    contact: contact || null,
    isSupplier,
    isSubcontractor,
  };
  await db.marketProvider.upsert({
    where: { memberId: member.id },
    create: { ...data, memberId: member.id, countryCode: member.countryCode },
    update: data,
  });
  refresh(SPACE, "/marches/prestataires");
  done(SPACE, "Votre fiche prestataire est enregistrée.");
}

export async function removeProvider() {
  const member = await requireMember();
  await db.marketProvider.deleteMany({ where: { memberId: member.id } });
  refresh(SPACE, "/marches/prestataires");
  done(SPACE, "Votre fiche prestataire est retirée.");
}

export async function toggleMarketVisibility(formData: FormData) {
  const member = await requireMember();
  if (member.role !== "manager" || member.approvalStatus !== "approved") {
    fail("/manager", "Cette action est réservée aux managers approuvés.");
  }
  const marketId = uuid(formData, "marketId");
  const market = marketId ? await db.market.findUnique({ where: { id: marketId } }) : null;
  if (!market) fail("/manager/marches", "Ce marché est introuvable.");
  const hide = !market.hiddenAt;
  await db.market.update({ where: { id: market.id }, data: { hiddenAt: hide ? new Date() : null } });
  await audit(member.id, hide ? "market_hidden" : "market_restored", "market", market.id);
  if (hide) {
    await notify(market.ownerId, "Marché masqué", `« ${market.title} » a été masqué par la modération.`, SPACE);
  }
  refresh("/manager/marches", "/marches", "/", `/marches/${market.id}`);
  done("/manager/marches", hide ? "Marché masqué." : "Marché rétabli.");
}
