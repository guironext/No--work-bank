import "server-only";

import { createHash } from "crypto";
import { db } from "./db";

export const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashInvitationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export type InvitationState = "acceptee" | "revoquee" | "expiree" | "en_cours";

export function invitationState(invitation: {
  acceptedAt: Date | null;
  revokedAt: Date | null;
  expiresAt: Date;
}): InvitationState {
  if (invitation.acceptedAt) return "acceptee";
  if (invitation.revokedAt) return "revoquee";
  if (invitation.expiresAt.getTime() <= Date.now()) return "expiree";
  return "en_cours";
}

/** Invitations envoyées par un compte, les plus récentes d'abord. */
export async function listInvitationsBy(createdById: string) {
  return db.memberInvitation.findMany({
    where: { createdById },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, email: true, role: true, createdAt: true, expiresAt: true, acceptedAt: true, revokedAt: true },
  });
}

export async function findActiveInvitation(token: string) {
  if (!/^[\da-f]{64}$/i.test(token)) return null;

  return db.memberInvitation.findFirst({
    where: {
      tokenHash: hashInvitationToken(token),
      acceptedAt: null,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });
}
