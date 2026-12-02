"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/admin", "Vue d’ensemble"],
  ["/admin/utilisateurs", "Utilisateurs"],
  ["/admin/comptes-inactifs", "Comptes inactifs"],
] as const;

export function NavbarAdmin() {
  const path = usePathname();

  return (
    <nav
      aria-label="Navigation administration"
      className="no-print sticky top-0 z-20 -mx-4 mb-5 flex snap-x gap-2 overflow-x-auto border-b border-line bg-paper/95 px-4 py-2 backdrop-blur-sm sm:mx-0 sm:rounded-2xl sm:border sm:bg-white sm:p-2"
    >
      {links.map(([href, label]) => {
        const active = href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`min-h-11 shrink-0 snap-start rounded-xl px-4 py-2 text-sm font-semibold inline-flex items-center ${
              active ? "bg-navy text-white" : "text-navy/75 hover:bg-white sm:hover:bg-paper"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
