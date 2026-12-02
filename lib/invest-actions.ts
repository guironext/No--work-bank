"use server";

import { revalidatePath } from "next/cache";
import type { InvestNeedType, InvestorKind, InvestStage, MeetingMode } from "./generated/prisma/client";
import { db } from "./db";
import { done, fail, integer, text } from "./http";
import {
  canBeInvestor,
  canPresentProject,
  INVESTOR_KINDS,
  NEED_TYPES,
  STAGES,
} from "./invest-constants";
import { requireMember } from "./member";
import { audit, notify } from "./notify";

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const SPACE = "/invest/mon-espace";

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

// ---------------------------------------------------------------------------
// Projets
// ---------------------------------------------------------------------------

export async function publishProject(formData: FormData) {
  const path = "/invest/publier";
  const member = await requireMember();
  if (!canPresentProject(member)) fail(path, "Votre type de compte ne permet pas de présenter un projet.");

  const title = text(formData, "title", 140);
  const summary = text(formData, "summary", 800);
  const sector = text(formData, "sector", 80);
  const city = text(formData, "city", 80);
  const stage = text(formData, "stage", 20) as InvestStage;
  const needType = text(formData, "needType", 20) as InvestNeedType;
  const needAmount = integer(formData, "needAmount");
  const dossier = text(formData, "dossier", 8000);
  const dossierUrl = webUrl(text(formData, "dossierUrl", 400));

  if (formData.get("acknowledged") !== "on") {
    fail(path, "Confirmez que vous avez compris le rôle de NOÉ INVEST (mise en relation uniquement).");
  }
  if (title.length < 5) fail(path, "Donnez un titre d’au moins 5 caractères.");
  if (summary.length < 30) fail(path, "Résumez votre projet en quelques phrases (30 caractères minimum).");
  if (!(STAGES as readonly string[]).includes(stage)) fail(path, "Choisissez le stade du projet.");
  if (!(NEED_TYPES as readonly string[]).includes(needType)) fail(path, "Choisissez le type de partenariat recherché.");
  if (needAmount !== null && needAmount < 0) fail(path, "Le montant doit être positif.");
  if (dossierUrl === "invalid") fail(path, "Le lien du dossier doit commencer par https://");

  const project = await db.investProject.create({
    data: {
      ownerId: member.id,
      title,
      summary,
      sector: sector || null,
      city: city || null,
      countryCode: member.countryCode,
      stage,
      needType,
      needAmount,
      dossier: dossier || null,
      dossierUrl,
      acknowledgedAt: new Date(),
    },
  });
  await audit(member.id, "invest_project_submitted", "invest_project", project.id);
  refresh(SPACE, "/manager/invest");
  done(SPACE, "Votre projet est enregistré. Il sera visible après validation par nos managers.");
}

export async function closeProject(formData: FormData) {
  const member = await requireMember();
  const id = uuid(formData, "projectId");
  const project = id ? await db.investProject.findUnique({ where: { id } }) : null;
  if (!project || project.ownerId !== member.id) fail(SPACE, "Ce projet est introuvable.");
  await db.investProject.update({ where: { id: project.id }, data: { status: "clos" } });
  refresh(SPACE, "/invest", "/", `/invest/${project.id}`);
  done(SPACE, "Projet clos.");
}

// ---------------------------------------------------------------------------
// Profil investisseur
// ---------------------------------------------------------------------------

export async function saveInvestor(formData: FormData) {
  const member = await requireMember();
  if (!canBeInvestor(member)) fail(SPACE, "Seuls les comptes entreprise peuvent créer une fiche investisseur.");

  const name = text(formData, "name", 120);
  const kind = text(formData, "kind", 20) as InvestorKind;
  const description = text(formData, "description", 2000);
  const sectors = text(formData, "sectors", 200);
  const stages = text(formData, "stages", 200);
  const city = text(formData, "city", 80);
  const contact = text(formData, "contact", 200);
  const ticketMin = integer(formData, "ticketMin");
  const ticketMax = integer(formData, "ticketMax");

  if (name.length < 2) fail(SPACE, "Indiquez votre nom ou celui de votre structure.");
  if (!(INVESTOR_KINDS as readonly string[]).includes(kind)) fail(SPACE, "Choisissez votre profil.");
  if (description.length < 20) fail(SPACE, "Présentez votre démarche en quelques phrases (20 caractères minimum).");
  if ((ticketMin !== null && ticketMin < 0) || (ticketMax !== null && ticketMax < 0)) {
    fail(SPACE, "Les montants doivent être positifs.");
  }
  if (ticketMin !== null && ticketMax !== null && ticketMin > ticketMax) {
    fail(SPACE, "Le montant minimum dépasse le maximum.");
  }

  const data = {
    name,
    kind,
    description,
    sectors: sectors || null,
    stages: stages || null,
    city: city || null,
    contact: contact || null,
    ticketMin,
    ticketMax,
    validatedAt: null,
  };
  await db.investorProfile.upsert({
    where: { memberId: member.id },
    create: { ...data, memberId: member.id, countryCode: member.countryCode },
    update: data,
  });
  refresh(SPACE, "/invest/investisseurs", "/manager/invest");
  done(SPACE, "Votre fiche est enregistrée. Elle sera visible après validation par nos managers.");
}

export async function removeInvestor() {
  const member = await requireMember();
  await db.investorProfile.deleteMany({ where: { memberId: member.id } });
  refresh(SPACE, "/invest/investisseurs");
  done(SPACE, "Votre fiche est retirée.");
}

// ---------------------------------------------------------------------------
// Mises en relation
// ---------------------------------------------------------------------------

export async function requestIntro(formData: FormData) {
  const projectId = uuid(formData, "projectId");
  const path = `/invest/${projectId}`;
  const member = await requireMember();
  if (!projectId) fail("/invest", "Ce projet est introuvable.");
  if (!canBeInvestor(member)) fail(path, "Seuls les comptes entreprise peuvent demander une mise en relation.");

  const profile = await db.investorProfile.findUnique({ where: { memberId: member.id } });
  if (!profile) fail(SPACE, "Créez d’abord votre fiche investisseur.");
  const project = await db.investProject.findUnique({ where: { id: projectId } });
  if (!project || !project.validatedAt) fail("/invest", "Ce projet est introuvable.");
  if (project.status !== "ouvert") fail(path, "Ce projet n’est plus en recherche de partenaire.");
  if (project.ownerId === member.id) fail(path, "Vous ne pouvez pas être partenaire de votre propre projet.");

  const message = text(formData, "message", 2000);
  if (message.length < 20) fail(path, "Présentez votre intérêt en quelques phrases (20 caractères minimum).");

  const existing = await db.investIntro.findUnique({
    where: { projectId_investorId: { projectId, investorId: member.id } },
  });
  if (existing) fail(path, "Une mise en relation existe déjà pour ce projet.");

  const intro = await db.investIntro.create({
    data: { projectId, investorId: member.id, initiatorId: member.id, message },
  });
  await notify(
    project.ownerId,
    "Demande de mise en relation",
    `${profile.name} souhaite échanger au sujet de « ${project.title} ».`,
    `/invest/echanges/${intro.id}`,
  );
  refresh(path, SPACE);
  done(`/invest/echanges/${intro.id}`, "Votre demande est envoyée.");
}

export async function inviteInvestor(formData: FormData) {
  const member = await requireMember();
  const projectId = uuid(formData, "projectId");
  const investorId = uuid(formData, "investorId");
  const path = "/invest/investisseurs";
  if (!projectId || !investorId) fail(path, "Sélectionnez un projet.");

  const project = await db.investProject.findUnique({ where: { id: projectId } });
  if (!project || project.ownerId !== member.id) fail(path, "Ce projet est introuvable.");
  if (!project.validatedAt || project.status !== "ouvert") fail(path, "Ce projet n’est pas ouvert aux mises en relation.");
  const investor = await db.investorProfile.findUnique({ where: { memberId: investorId } });
  if (!investor || !investor.validatedAt) fail(path, "Cet investisseur est introuvable.");

  const message = text(formData, "message", 2000);
  if (message.length < 20) fail(path, "Présentez votre projet en quelques phrases (20 caractères minimum).");
  const existing = await db.investIntro.findUnique({
    where: { projectId_investorId: { projectId, investorId } },
  });
  if (existing) fail(path, "Une mise en relation existe déjà avec cet investisseur pour ce projet.");

  const intro = await db.investIntro.create({
    data: { projectId, investorId, initiatorId: member.id, message },
  });
  await notify(
    investorId,
    "Demande de mise en relation",
    `Le porteur du projet « ${project.title} » souhaite vous présenter son dossier.`,
    `/invest/echanges/${intro.id}`,
  );
  refresh(SPACE);
  done(`/invest/echanges/${intro.id}`, "Votre demande est envoyée.");
}

async function loadParty(introId: string) {
  const member = await requireMember();
  const intro = introId
    ? await db.investIntro.findUnique({ where: { id: introId }, include: { project: true } })
    : null;
  const isOwner = intro?.project.ownerId === member.id;
  const isInvestor = intro?.investorId === member.id;
  if (!intro || (!isOwner && !isInvestor)) fail(SPACE, "Cet échange est introuvable.");
  const otherId = isOwner ? intro.investorId : intro.project.ownerId;
  return { member, intro, otherId, path: `/invest/echanges/${intro.id}` };
}

export async function respondIntro(formData: FormData) {
  const { member, intro, path } = await loadParty(uuid(formData, "introId"));
  if (intro.initiatorId === member.id) fail(path, "Vous ne pouvez pas répondre à votre propre demande.");
  if (intro.status !== "demandee") fail(path, "Cette demande a déjà été traitée.");
  const accept = text(formData, "decision", 10) === "accept";
  await db.investIntro.update({
    where: { id: intro.id },
    data: { status: accept ? "en_discussion" : "refusee" },
  });
  await notify(
    intro.initiatorId,
    accept ? "Mise en relation acceptée" : "Mise en relation refusée",
    accept
      ? `Votre demande pour « ${intro.project.title} » est acceptée. Le dossier complet est consultable.`
      : `Votre demande pour « ${intro.project.title} » n’a pas été acceptée.`,
    path,
  );
  refresh(path, SPACE);
  done(path, accept ? "Mise en relation acceptée." : "Demande refusée.");
}

export async function postMessage(formData: FormData) {
  const { member, intro, otherId, path } = await loadParty(uuid(formData, "introId"));
  if (intro.status !== "en_discussion") fail(path, "Les échanges ne sont pas ouverts pour cette mise en relation.");
  const body = text(formData, "body", 4000);
  if (!body) fail(path, "Écrivez votre message.");
  await db.investMessage.create({ data: { introId: intro.id, authorId: member.id, body } });
  await db.investIntro.update({ where: { id: intro.id }, data: { updatedAt: new Date() } });
  await notify(otherId, "Nouveau message", `Nouveau message au sujet de « ${intro.project.title} ».`, path);
  refresh(path);
  done(path, "Message envoyé.");
}

export async function proposeMeeting(formData: FormData) {
  const { member, intro, otherId, path } = await loadParty(uuid(formData, "introId"));
  if (intro.status !== "en_discussion") fail(path, "Les rencontres se planifient une fois la mise en relation acceptée.");
  const raw = text(formData, "scheduledAt", 20);
  const mode = text(formData, "mode", 20) as MeetingMode;
  const location = text(formData, "location", 300);
  const note = text(formData, "note", 1000);
  const scheduledAt = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw) ? new Date(`${raw}:00.000Z`) : null;
  if (!scheduledAt || Number.isNaN(scheduledAt.getTime())) fail(path, "Choisissez la date et l’heure de la rencontre.");
  if (scheduledAt.getTime() < Date.now()) fail(path, "La rencontre doit avoir lieu dans le futur.");
  if (mode !== "visio" && mode !== "presentiel" && mode !== "telephone") fail(path, "Choisissez le format de la rencontre.");

  await db.investMeeting.create({
    data: { introId: intro.id, proposedById: member.id, scheduledAt, mode, location: location || null, note: note || null },
  });
  await notify(otherId, "Rencontre proposée", `Une rencontre est proposée pour « ${intro.project.title} ».`, path);
  refresh(path, SPACE);
  done(path, "Rencontre proposée.");
}

export async function respondMeeting(formData: FormData) {
  const meetingId = uuid(formData, "meetingId");
  const meeting = meetingId ? await db.investMeeting.findUnique({ where: { id: meetingId } }) : null;
  if (!meeting) fail(SPACE, "Cette rencontre est introuvable.");
  const { member, intro, otherId, path } = await loadParty(meeting.introId);
  const decision = text(formData, "decision", 10);
  if (meeting.status === "annulee") fail(path, "Cette rencontre est annulée.");
  if (decision === "confirm") {
    if (meeting.proposedById === member.id) fail(path, "La rencontre doit être confirmée par l’autre partie.");
    await db.investMeeting.update({ where: { id: meeting.id }, data: { status: "confirmee" } });
  } else {
    await db.investMeeting.update({ where: { id: meeting.id }, data: { status: "annulee" } });
  }
  await notify(
    otherId,
    decision === "confirm" ? "Rencontre confirmée" : "Rencontre annulée",
    `Rencontre au sujet de « ${intro.project.title} ».`,
    path,
  );
  refresh(path, SPACE);
  done(path, decision === "confirm" ? "Rencontre confirmée." : "Rencontre annulée.");
}

export async function concludeIntro(formData: FormData) {
  const { member, intro, otherId, path } = await loadParty(uuid(formData, "introId"));
  if (intro.status !== "en_discussion") fail(path, "Seul un échange en cours peut être conclu.");
  const outcome = text(formData, "outcome", 1500);
  if (outcome.length < 10) fail(path, "Résumez en quelques mots la nature du partenariat conclu.");
  await db.$transaction([
    db.investIntro.update({
      where: { id: intro.id },
      data: { status: "conclu", outcome, concludedAt: new Date() },
    }),
    db.investProject.update({ where: { id: intro.projectId }, data: { status: "partenariat" } }),
  ]);
  await audit(member.id, "invest_partnership_recorded", "invest_intro", intro.id);
  await notify(otherId, "Partenariat enregistré", `Le partenariat pour « ${intro.project.title} » a été enregistré.`, path);
  refresh(path, SPACE, "/invest", "/", `/invest/${intro.projectId}`);
  done(path, "Partenariat enregistré.");
}

export async function abandonIntro(formData: FormData) {
  const { intro, otherId, path } = await loadParty(uuid(formData, "introId"));
  if (intro.status !== "demandee" && intro.status !== "en_discussion") fail(path, "Cet échange est terminé.");
  await db.investIntro.update({ where: { id: intro.id }, data: { status: "abandonne" } });
  await notify(otherId, "Échange clos", `L’échange au sujet de « ${intro.project.title} » a été clos.`, path);
  refresh(path, SPACE);
  done(path, "Échange clos.");
}

// ---------------------------------------------------------------------------
// Modération (managers)
// ---------------------------------------------------------------------------

export async function toggleInvestValidation(formData: FormData) {
  const member = await requireMember();
  const back = "/manager/invest";
  if (member.role !== "manager" || member.approvalStatus !== "approved") {
    fail("/manager", "Cette action est réservée aux managers approuvés.");
  }
  const kind = text(formData, "kind", 10);
  const id = uuid(formData, "id");
  if (!id) fail(back, "Élément introuvable.");

  if (kind === "project") {
    const project = await db.investProject.findUnique({ where: { id } });
    if (!project) fail(back, "Projet introuvable.");
    const validate = !project.validatedAt;
    await db.investProject.update({ where: { id }, data: { validatedAt: validate ? new Date() : null } });
    await audit(member.id, validate ? "invest_project_validated" : "invest_project_unvalidated", "invest_project", id);
    await notify(
      project.ownerId,
      validate ? "Projet validé" : "Projet retiré",
      validate
        ? `« ${project.title} » est visible dans NOÉ INVEST.`
        : `« ${project.title} » n’est plus visible dans NOÉ INVEST.`,
      validate ? `/invest/${id}` : SPACE,
    );
  } else if (kind === "investor") {
    const profile = await db.investorProfile.findUnique({ where: { id } });
    if (!profile) fail(back, "Fiche introuvable.");
    const validate = !profile.validatedAt;
    await db.investorProfile.update({ where: { id }, data: { validatedAt: validate ? new Date() : null } });
    await audit(member.id, validate ? "investor_validated" : "investor_unvalidated", "investor_profile", id);
    await notify(
      profile.memberId,
      validate ? "Fiche investisseur validée" : "Fiche investisseur retirée",
      validate ? "Votre fiche est visible dans NOÉ INVEST." : "Votre fiche n’est plus visible dans NOÉ INVEST.",
      SPACE,
    );
  } else {
    fail(back, "Élément introuvable.");
  }
  refresh(back, "/invest", "/invest/investisseurs", "/");
  done(back, "Mise à jour effectuée.");
}
