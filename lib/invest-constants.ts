export const INVEST_NOTICE =
  "NOÉ INVEST est un espace de présentation et de mise en relation. NOÉ ne collecte aucun fonds, ne place aucun produit financier, ne fournit aucun conseil financier réglementé et n’intervient pas dans les transactions. Tout accord se conclut directement entre les parties, sous leur seule responsabilité.";

export const INVEST_ACK =
  "Je comprends que NOÉ INVEST est uniquement un espace de présentation et de mise en relation : NOÉ ne collecte pas de fonds et n’est pas un intermédiaire financier.";

export const STAGES = ["idee", "prototype", "demarrage", "croissance"] as const;
export type StageValue = (typeof STAGES)[number];
export const STAGE_LABELS: Record<StageValue, string> = {
  idee: "Idée",
  prototype: "Prototype",
  demarrage: "Démarrage",
  croissance: "Croissance",
};

export const NEED_TYPES = ["fonds_propres", "pret", "subvention", "partenariat", "autre"] as const;
export type NeedTypeValue = (typeof NEED_TYPES)[number];
export const NEED_LABELS: Record<NeedTypeValue, string> = {
  fonds_propres: "Ouverture du capital",
  pret: "Prêt",
  subvention: "Subvention ou don",
  partenariat: "Partenariat financier",
  autre: "Autre",
};

export const PROJECT_STATUS_LABELS = {
  ouvert: "En recherche de partenaire",
  partenariat: "Partenariat conclu",
  clos: "Clos",
} as const;

export const INVESTOR_KINDS = ["business_angel", "fonds", "institution", "entreprise", "autre"] as const;
export type InvestorKindValue = (typeof INVESTOR_KINDS)[number];
export const INVESTOR_KIND_LABELS: Record<InvestorKindValue, string> = {
  business_angel: "Investisseur privé",
  fonds: "Fonds d’investissement",
  institution: "Institution ou banque de développement",
  entreprise: "Entreprise partenaire",
  autre: "Autre",
};

export const INTRO_STATUS_LABELS = {
  demandee: "Demande envoyée",
  en_discussion: "En discussion",
  conclu: "Partenariat conclu",
  refusee: "Refusée",
  abandonne: "Abandonnée",
} as const;

export const MEETING_MODE_LABELS = {
  visio: "Visioconférence",
  presentiel: "En présentiel",
  telephone: "Téléphone",
} as const;

export const MEETING_STATUS_LABELS = {
  proposee: "Proposée",
  confirmee: "Confirmée",
  annulee: "Annulée",
} as const;

/** Qui peut présenter un projet à la recherche de financement. */
export const OWNER_ROLES = ["entreprise", "centre_formation", "formateur"] as const;
/** Qui peut se présenter comme partenaire financier (le rôle Entreprise couvre aussi les investisseurs). */
export const INVESTOR_ROLES = ["entreprise"] as const;

export function canPresentProject(member: { role: string; approvalStatus: string }) {
  return member.approvalStatus === "approved" && (OWNER_ROLES as readonly string[]).includes(member.role);
}

export function canBeInvestor(member: { role: string; approvalStatus: string }) {
  return member.approvalStatus === "approved" && (INVESTOR_ROLES as readonly string[]).includes(member.role);
}

/** Statuts d’une mise en relation qui donnent accès au dossier complet. */
export function grantsDossierAccess(status: string) {
  return status === "en_discussion" || status === "conclu";
}
