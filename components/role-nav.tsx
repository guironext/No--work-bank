"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type RoleNavLink = { href: string; label: string };
export type RoleNavSection = { title: string; links: RoleNavLink[] };

export const ROLE_NAV: Record<string, Array<RoleNavLink | RoleNavSection>> = {
  candidat: [
    {
      title: "NOÉ Talents",
      links: [
        { href: "/candidat", label: "Tableau de bord" },
        { href: "/candidat/profil", label: "CV professionnel" },
        { href: "/emplois", label: "Offres d'emploi" },
        { href: "/candidat/profil#portfolio", label: "Portfolio" },
        { href: "/candidat/suivi", label: "Suivi des candidatures" },
        { href: "/candidat/invitations", label: "Invitations" },
      ],
    },
  ],
  entreprise: [
    { href: "/entreprise", label: "Accueil" },
    { href: "/entreprise/organisation", label: "Organisation" },
    { href: "/entreprise/candidatures", label: "Candidatures" },
    { href: "/entreprise/messages", label: "Messages" },
    { href: "/entreprise/profil", label: "Profil" },
  ],
  centre_formation: [
    { href: "/centre-formation", label: "Accueil" },
    { href: "/centre-formation/organisation", label: "Centre" },
    { href: "/centre-formation/offres/nouvelle", label: "Offres" },
    { href: "/centre-formation/candidatures", label: "Insertion" },
    { href: "/centre-formation/profil", label: "Profil" },
  ],
  directeur: [
    { href: "/directeur", label: "Accueil" },
    { href: "/directeur/explorer", label: "Suivi" },
    { href: "/directeur/messages", label: "Messages" },
    { href: "/directeur/profil", label: "Profil" },
  ],
  formateur: [
    { href: "/formateur", label: "Accueil" },
    { href: "/formateur/explorer", label: "Parcours" },
    { href: "/formateur/publier", label: "Cours" },
    { href: "/formateur/messages", label: "Messages" },
    { href: "/formateur/profil", label: "Profil" },
  ],
  manager: [
    {
      title: "Pilotage",
      links: [
        { href: "/manager", label: "Accueil" },
        { href: "/manager/intelligence", label: "Intelligence" },
        { href: "/manager/invitations", label: "Invitations" },
      ],
    },
    {
      title: "NOÉ Jobs",
      links: [
        { href: "/manager/opportunites", label: "Opportunités" },
        { href: "/manager/emplois-stages", label: "Emplois & stages" },
        { href: "/manager/emploi-ligne", label: "Emplois en ligne" },
      ],
    },
    {
      title: "Formation",
      links: [
        { href: "/manager/formation", label: "Formations" },
        { href: "/manager/examen-concours", label: "Examens & concours" },
      ],
    },
    {
      title: "Réseau",
      links: [
        { href: "/manager/entreprises", label: "Entreprises qui recrutent" },
        { href: "/manager/talent", label: "Talents" },
        { href: "/manager/projets", label: "Projets" },
        { href: "/manager/marches", label: "Marchés" },
        { href: "/manager/invest", label: "Invest" },
      ],
    },
  ],
  comptable: [
    { href: "/comptable", label: "Accueil" },
    { href: "/comptable/notifications", label: "Alertes" },
    { href: "/comptable/profil", label: "Profil" },
    { href: "/comptable/parametres", label: "Paramètres" },
  ],
};

function isActive(path: string, href: string, home: string) {
  if (href === home) return path === href;
  return path === href || path.startsWith(`${href}/`);
}

export function roleNavLinks(role: string): RoleNavLink[] {
  return (ROLE_NAV[role] ?? []).flatMap((item) => ("links" in item ? item.links : [item]));
}

export function RoleNav({ role, label }: { role: string; label: string }) {
  const path = usePathname();
  const links = roleNavLinks(role);
  const home = links[0]?.href ?? "/";

  return (
    <nav aria-label={label} className="no-print flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-1.5">
      {links.map(({ href, label: text }) => {
        const on = isActive(path, href, home);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold ${
              on ? "bg-navy text-white" : "text-navy/75 hover:bg-paper"
            }`}
          >
            {text}
          </Link>
        );
      })}
    </nav>
  );
}
