export const MARKET_KINDS = ["appel_offres", "demande_cotation", "commande"] as const;
export type MarketKindValue = (typeof MARKET_KINDS)[number];

export const MARKET_KIND_LABELS: Record<MarketKindValue, string> = {
  appel_offres: "Appel d’offres",
  demande_cotation: "Demande de cotation",
  commande: "Commande",
};

export const MARKET_KIND_HINTS: Record<MarketKindValue, string> = {
  appel_offres: "Mise en concurrence formelle avec cahier des charges.",
  demande_cotation: "Demandez des prix rapidement à plusieurs prestataires.",
  commande: "Publiez un besoin d’achat ou de sous-traitance précis.",
};

export const MARKET_STATUS_LABELS = {
  ouvert: "Ouvert",
  attribue: "Attribué",
  clos: "Clos",
} as const;

export const BID_STATUS_LABELS = {
  soumise: "Soumise",
  en_etude: "En étude",
  retenue: "Retenue",
  refusee: "Refusée",
  retiree: "Retirée",
} as const;

export const PROGRESS_LABELS = {
  en_cours: "En cours",
  livre: "Livré",
  termine: "Terminé",
} as const;

/** Rôles autorisés à publier un marché ou à répondre. */
export const MARKET_ROLES = ["entreprise", "centre_formation", "formateur"] as const;

export function canTrade(member: { role: string; approvalStatus: string }) {
  return (
    member.approvalStatus === "approved" &&
    (MARKET_ROLES as readonly string[]).includes(member.role)
  );
}

export function formatMoney(amount: number | null | undefined, currency = "XOF") {
  if (amount == null) return null;
  return `${new Intl.NumberFormat("fr-FR").format(amount)} ${currency === "XOF" ? "FCFA" : currency}`;
}

export function formatDate(value: Date | null | undefined) {
  if (!value) return null;
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(value);
}

export function isPast(date: Date | null | undefined) {
  if (!date) return false;
  const end = new Date(date);
  end.setUTCHours(23, 59, 59, 999);
  return end.getTime() < Date.now();
}
