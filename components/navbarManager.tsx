"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "./logo";
import { ROLE_NAV, type RoleNavLink, type RoleNavSection } from "./role-nav";

const sections = ROLE_NAV.manager as RoleNavSection[];

function isActive(path: string, href: string) {
  if (href === "/manager") return path === href;
  return path === href || path.startsWith(`${href}/`);
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function Icon({ href }: { href: string }) {
  switch (href) {
    case "/manager":
      return (
        <Svg>
          <path d="M3 11.5 12 4l9 7.5" />
          <path d="M5 10v10h14V10" />
        </Svg>
      );
    case "/manager/intelligence":
      return (
        <Svg>
          <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          <path d="m13 8 3-3 3 3" />
        </Svg>
      );
    case "/manager/invitations":
      return (
        <Svg>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </Svg>
      );
    case "/manager/opportunites":
      return (
        <Svg>
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2 5-5 2 2-5z" />
        </Svg>
      );
    case "/manager/emplois-stages":
      return (
        <Svg>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />
        </Svg>
      );
    case "/manager/emploi-ligne":
      return (
        <Svg>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </Svg>
      );
    case "/manager/formation":
      return (
        <Svg>
          <path d="m2 9 10-5 10 5-10 5z" />
          <path d="M6 11.5V16c0 1.2 2.7 3 6 3s6-1.8 6-3v-4.5" />
        </Svg>
      );
    case "/manager/examen-concours":
      return (
        <Svg>
          <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
          <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8" />
        </Svg>
      );
    case "/manager/entreprises":
      return (
        <Svg>
          <path d="M4 20V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v15M14 10h5a1 1 0 0 1 1 1v9M2 20h20" />
          <path d="M8 8h2M8 12h2M8 16h2" />
        </Svg>
      );
    case "/manager/talent":
      return (
        <Svg>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.7.7 3 2.3 3.5 5.2" />
        </Svg>
      );
    case "/manager/marches":
      return (
        <Svg>
          <path d="M3 9.5 5 4h14l2 5.5M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12.5V20h14v-7.5" />
          <path d="M10 20v-4h4v4" />
        </Svg>
      );
    case "/manager/invest":
      return (
        <Svg>
          <path d="M3 17 9 11l4 4 8-8" />
          <path d="M15 7h6v6" />
        </Svg>
      );
    case "/manager/projets":
      return (
        <Svg>
          <path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V17h5.4v-1.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3z" />
          <path d="M9.5 20.5h5" />
        </Svg>
      );
    default:
      return (
        <Svg>
          <circle cx="12" cy="12" r="3" />
        </Svg>
      );
  }
}

/** Anneau animé sur l'icône tant que la page demandée se charge. */
function PendingRing() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" className="manager-link-pending" data-pending={pending} />;
}

function RailLink({
  link,
  path,
  requested,
  onRequest,
}: {
  link: RoleNavLink;
  path: string;
  /** Lien cliqué dont la page n'est pas encore affichée. */
  requested: string | null;
  onRequest: (href: string) => void;
}) {
  // Le lien cliqué est mis en avant tout de suite, sans attendre la fin du chargement.
  const on = requested ? requested === link.href : isActive(path, link.href);
  return (
    <Link
      href={link.href}
      aria-current={on ? "page" : undefined}
      title={link.label}
      className="manager-link"
      onClick={() => onRequest(link.href)}
    >
      <span className="manager-link-icon">
        <Icon href={link.href} />
        <PendingRing />
      </span>
      <span className="manager-link-label">{link.label}</span>
    </Link>
  );
}

/** Rail de navigation : icônes seules au repos, s'élargit au survol ou au focus clavier. */
export function NavbarManager() {
  const path = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const [more, setMore] = useState(false);
  // Lien cliqué dont la page n'est pas encore affichée : effacé dès que l'adresse change.
  const [requested, setRequested] = useState<string | null>(null);
  const [shownPath, setShownPath] = useState(path);
  if (shownPath !== path) {
    setShownPath(path);
    setRequested(null);
  }

  // Indique s'il reste des entrées sous la zone visible (le défilement n'a pas de barre visible).
  const updateMore = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    setMore(nav.scrollHeight - nav.scrollTop - nav.clientHeight > 4);
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    updateMore();
    const observer = new ResizeObserver(updateMore);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [updateMore]);

  // Garde l'entrée active visible quand on change de page.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    const item = active.getBoundingClientRect();
    const box = nav.getBoundingClientRect();
    if (item.bottom > box.bottom) nav.scrollTop += item.bottom - box.bottom + 12;
    else if (item.top < box.top) nav.scrollTop -= box.top - item.top + 12;
    updateMore();
  }, [path, updateMore]);

  return (
    <aside className="manager-rail no-print" aria-label="Navigation manager">
      <Link href="/manager" className="manager-brand" aria-label="Accueil manager">
        <span className="manager-link-icon">
          <Logo size={36} />
        </span>
        <span className="manager-link-label manager-brand-text">
          NOÉ
          <br />
          WORK BANK
        </span>
      </Link>

      <div className="manager-nav-wrap">
        <nav ref={navRef} className="manager-rail-nav" onScroll={updateMore}>
          {sections.map((section) => (
            <div key={section.title} className="manager-group">
              <p className="manager-group-title">
                <span>{section.title}</span>
              </p>
              {section.links.map((link) => (
                <RailLink
                  key={link.href}
                  link={link}
                  path={path}
                  requested={requested}
                  onRequest={setRequested}
                />
              ))}
            </div>
          ))}
        </nav>
        {more ? (
          <div className="manager-more">
            <button
              type="button"
              aria-label="Voir la suite du menu"
              onClick={() => navRef.current?.scrollBy({ top: 180, behavior: "smooth" })}
            >
              <Svg>
                <path d="m6 9 6 6 6-6" />
              </Svg>
            </button>
          </div>
        ) : null}
      </div>

      <div className="manager-foot">
        <Link href="/" className="manager-link manager-link-quiet" title="Voir le site">
          <span className="manager-link-icon">
            <Svg>
              <path d="M14 4h6v6M20 4l-9 9" />
              <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </Svg>
          </span>
          <span className="manager-link-label">Voir le site</span>
        </Link>
        <p className="manager-badge" aria-hidden="true">
          <span className="manager-badge-dot" />
          <span className="manager-link-label">Espace Manager</span>
        </p>
      </div>
    </aside>
  );
}
