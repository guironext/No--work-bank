const SPACE_BY_ROLE: Record<string, string> = {
  candidat: "candidat",
  entreprise: "entreprise",
  centre_formation: "centre-formation",
  directeur: "directeur",
  formateur: "formateur",
  manager: "manager",
  comptable: "comptable",
};

export const SPACE_SLUGS = Object.values(SPACE_BY_ROLE);

export function spaceSlug(role: string) {
  return SPACE_BY_ROLE[role] ?? role;
}

export function roleFromSpace(space: string) {
  return Object.entries(SPACE_BY_ROLE).find(([, slug]) => slug === space)?.[0] ?? null;
}

export function spacePrefix(role: string) {
  return `/${spaceSlug(role)}`;
}

/** Session exclusive de travail de chaque rôle, atteinte dès que le compte est validé. */
export function spaceHome(role: string) {
  if (role === "admin") return "/admin";
  if (role === "manager") return "/manager";
  return spacePrefix(role);
}

export function profileHref(role: string) {
  return `${spacePrefix(role)}/profil`;
}

export function cvHref(role: string) {
  return `${spacePrefix(role)}/profil/cv`;
}

export function applicationsHref(role: string) {
  return `${spacePrefix(role)}/suivi`;
}

export function favoritesHref(role: string) {
  return `${spacePrefix(role)}/favoris`;
}

export function exploreHref(role: string) {
  return `${spacePrefix(role)}/explorer`;
}

export function publishHref(role: string) {
  return `${spacePrefix(role)}/publier`;
}

export function messagesHref(role: string) {
  return `${spacePrefix(role)}/messages`;
}

export function conversationHref(role: string, id: string) {
  return `${messagesHref(role)}/${id}`;
}

export function notificationsHref(role: string) {
  return `${spacePrefix(role)}/notifications`;
}

export function settingsHref(role: string) {
  return `${spacePrefix(role)}/parametres`;
}

export function referralHref(role: string) {
  return `${spacePrefix(role)}/parrainage`;
}

export function plansHref(role: string) {
  return `${spacePrefix(role)}/abonnements`;
}

export function paymentsHref(role: string) {
  return `${spacePrefix(role)}/paiements`;
}

export function supportHref(role: string) {
  return `${spacePrefix(role)}/assistance`;
}

export function companyHref(role: string) {
  return `${spacePrefix(role)}/organisation`;
}

export function newJobHref(role: string) {
  return `${spacePrefix(role)}/offres/nouvelle`;
}

export function receivedApplicationsHref(role: string) {
  return `${spacePrefix(role)}/candidatures`;
}

export function receivedApplicationHref(role: string, id: string) {
  return `${receivedApplicationsHref(role)}/${id}`;
}

export function invitationsHref(role: string) {
  return `${spacePrefix(role)}/invitations`;
}

function accountLinks(role: string): [string, string][] {
  return [
    [notificationsHref(role), "Alertes"],
    [settingsHref(role), "Paramètres"],
    [supportHref(role), "Assistance"],
  ];
}

export function navLinks(role: string, showAdmin = false) {
  const home = spaceHome(role);
  let main: [string, string][];
  let extra: [string, string][];
  switch (role) {
    case "candidat":
      main = [
        [home, "Accueil"],
        [exploreHref(role), "Explorer"],
        [applicationsHref(role), "Suivi"],
        [messagesHref(role), "Messages"],
        [profileHref(role), "Profil"],
      ];
      extra = [
        ["/emplois", "Emplois"],
        [favoritesHref(role), "Favoris"],
        [cvHref(role), "Mon CV"],
        [plansHref(role), "Formations"],
        [invitationsHref(role), "Invitations"],
        [referralHref(role), "Parrainage"],
        [paymentsHref(role), "Paiements"],
        ...accountLinks(role),
      ];
      break;
    case "entreprise":
      main = [
        [home, "Accueil"],
        [companyHref(role), "Organisation"],
        [receivedApplicationsHref(role), "Candidatures"],
        [messagesHref(role), "Messages"],
        [profileHref(role), "Profil"],
      ];
      extra = [
        [newJobHref(role), "Offres"],
        [exploreHref(role), "Talents"],
        ["/marches", "Marchés"],
        ["/invest", "Invest"],
        [plansHref(role), "Abonnements"],
        [paymentsHref(role), "Paiements"],
        ...accountLinks(role),
      ];
      break;
    case "centre_formation":
      main = [
        [home, "Accueil"],
        [companyHref(role), "Centre"],
        [newJobHref(role), "Offres"],
        [receivedApplicationsHref(role), "Insertion"],
        [profileHref(role), "Profil"],
      ];
      extra = [
        [exploreHref(role), "Diplômés"],
        [cvHref(role), "Portfolio"],
        [messagesHref(role), "Messages"],
        ["/marches", "Marchés"],
        [plansHref(role), "Abonnements"],
        [paymentsHref(role), "Paiements"],
        ...accountLinks(role),
      ];
      break;
    case "directeur":
      main = [
        [home, "Accueil"],
        [exploreHref(role), "Suivi"],
        [messagesHref(role), "Messages"],
        [profileHref(role), "Profil"],
      ];
      extra = [
        [plansHref(role), "Abonnements"],
        [paymentsHref(role), "Paiements"],
        ...accountLinks(role),
      ];
      break;
    case "formateur":
      main = [
        [home, "Accueil"],
        [exploreHref(role), "Parcours"],
        [publishHref(role), "Cours"],
        [messagesHref(role), "Messages"],
        [profileHref(role), "Profil"],
      ];
      extra = [
        [cvHref(role), "Profil formateur"],
        [plansHref(role), "Abonnements"],
        [paymentsHref(role), "Paiements"],
        ...accountLinks(role),
      ];
      break;
    default:
      main = [
        [home, "Accueil"],
        [exploreHref(role), "Explorer"],
        [messagesHref(role), "Messages"],
        [profileHref(role), "Profil"],
        [settingsHref(role), "Paramètres"],
      ];
      extra = accountLinks(role);
  }
  if (showAdmin) extra.push(["/admin", "Administration"]);
  return { home, main, extra };
}

export function withSearch(
  path: string,
  searchParams: Record<string, string | string[] | undefined>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string") params.set(key, value);
    else if (value) for (const item of value) params.append(key, item);
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
