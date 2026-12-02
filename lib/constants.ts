export const ROLES = [
  ["admin", "Administrateur", "Administration et gestion de la plateforme"],
  ["manager", "Manager", "Pilotage d'équipe et opérations"],
  ["comptable", "Comptable", "Gestion comptable et financière"],
  ["formateur", "Formateur", "Cours, évaluations et certifications"],
  ["directeur", "Directeur", "Direction et supervision de la structure"],
  ["candidat", "Candidat / Étudiant", "CV, candidatures et formations"],
  [
    "entreprise",
    "Entreprise",
    "Recrutement, prestataires et marchés, projets et partenaires, recherche, présélection et consultation des projets autorisés",
  ],
  [
    "centre_formation",
    "Centre de formations",
    "CV, candidatures et formations, portfolio, emplois et missions",
  ],
] as const;

export type RoleValue = (typeof ROLES)[number][0];

/** Rôles proposés sur /bienvenue : les seuls accessibles sans invitation. */
export const SIGNUP_ROLES = ["candidat", "entreprise", "centre_formation"] as const satisfies readonly RoleValue[];

export function isSignupRole(role: string): role is (typeof SIGNUP_ROLES)[number] {
  return (SIGNUP_ROLES as readonly string[]).includes(role);
}

/** Rôles uniquement accessibles sur invitation. */
export const INVITATION_ONLY_ROLES = ROLES.map(([value]) => value).filter((value) => !isSignupRole(value));

/** Qui peut inviter quel rôle. Toute invitation reste soumise à la validation de l'administrateur. */
const INVITABLE_ROLES: Partial<Record<RoleValue, readonly RoleValue[]>> = {
  admin: ROLES.map(([value]) => value),
  manager: ["comptable", "formateur", "directeur", "candidat", "entreprise", "centre_formation"],
  candidat: ["formateur", "directeur"],
};

/** Nombre maximal d'invitations en cours pour un compte qui n'est pas administrateur. */
export const INVITATION_ACTIVE_LIMIT = 10;

export function invitableRoles(member: { role: string; isAdmin?: boolean }): readonly RoleValue[] {
  if (member.isAdmin) return INVITABLE_ROLES.admin ?? [];
  return INVITABLE_ROLES[member.role as RoleValue] ?? [];
}

/** Rôles dont les parrainages ouvrent droit à des commissions (aucun depuis la suppression du rôle Ambassadeur). */
export const COMMISSION_ROLES: readonly string[] = [];

export const APPLICATION_LABELS: Record<string, string> = {
  envoyee: "Candidature envoyée",
  recue: "Candidature reçue",
  preselectionnee: "Profil présélectionné",
  entretien: "Entretien programmé",
  retenue: "Candidature retenue",
  non_retenue: "Candidature non retenue",
  recrutement_confirme: "Recrutement confirmé",
};

export const VERIFICATION_LABELS: Record<string, string> = {
  en_attente: "En attente",
  verifie: "Vérifié",
  rejete: "Rejeté",
};

export const SECTORS = [
  "Numérique",
  "BTP",
  "Agro-industrie",
  "Banque et finance",
  "Énergie",
  "Santé",
  "Éducation",
  "Commerce",
  "Transport",
  "Industrie",
  "Services",
];

export const CONTRACTS = ["CDI", "CDD", "Stage", "Alternance", "Mission", "Freelance"];

export const EDUCATION_LEVELS = [
  "Secondaire",
  "Baccalauréat",
  "Brevet de technicien",
  "Bac+2",
  "Bac+3",
  "Bac+4",
  "Bac+5",
  "Ingénieur",
  "Licence",
  "Master",
  "Doctorat",
  "Autre",
];

export const AVAILABILITY = ["Immédiate", "Sous 1 mois", "Sous 3 mois", "En poste"];

export const PROVIDERS = [
  ["cinetpay", "CinetPay"],
  ["orange", "Orange Money"],
  ["mtn", "MTN Mobile Money"],
  ["moov", "Moov Money"],
  ["wave", "Wave"],
  ["carte", "Carte bancaire"],
];

export function canPostJobs(role: string) {
  return role === "entreprise" || role === "centre_formation";
}

export function roleLabel(role: string) {
  return ROLES.find((item) => item[0] === role)?.[1] ?? role;
}
