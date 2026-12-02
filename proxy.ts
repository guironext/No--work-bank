import { NextResponse, type NextRequest } from "next/server";
import { clerkMiddleware } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { spaceHome, spacePrefix } from "@/lib/space";

/** Chemin normalisé : minuscules, sans barre finale. */
function pathOf(request: NextRequest) {
  const pathname = request.nextUrl.pathname.toLowerCase().replace(/\/+$/, "");
  return pathname || "/";
}

/** Le chemin est le préfixe lui-même ou l'un de ses sous-chemins. */
function inSection(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

// Espaces de travail exclusifs. "/entreprise" seul reste la page publique de
// l'annuaire des entreprises : seul "/entreprise/…" est réservé au rôle entreprise.
const roleRoutes = [
  ["candidat", (pathname: string) => inSection(pathname, "/candidat")],
  ["entreprise", (pathname: string) => pathname.startsWith("/entreprise/")],
  ["centre_formation", (pathname: string) => inSection(pathname, "/centre-formation")],
  ["directeur", (pathname: string) => inSection(pathname, "/directeur")],
  ["formateur", (pathname: string) => inSection(pathname, "/formateur")],
  ["comptable", (pathname: string) => inSection(pathname, "/comptable")],
] as const;

// Pages qui exigent une connexion, quel que soit le rôle.
const PROTECTED_PREFIXES = [
  "/bienvenue",
  "/tableau-de-bord",
  "/profil",
  "/candidatures",
  "/favoris",
  "/explorer",
  "/publier",
  "/messages",
  "/notifications",
  "/parrainage",
  "/abonnements",
  "/paiements",
  "/parametres",
  "/assistance",
  "/admin",
  "/manager",
  "/comptable",
];

function isSharedRoute(pathname: string) {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default clerkMiddleware(async (auth, request) => {
  // A server action must receive its own response. Sending the sign-in page
  // instead makes the form fail with "An unexpected response was received".
  if (request.headers.has("next-action")) return;

  const pathname = pathOf(request);
  const matched = roleRoutes.find(([, match]) => match(pathname));
  if (matched || isSharedRoute(pathname)) await auth.protect();
  if (!matched) return;

  const { userId } = await auth();
  if (!userId) return;

  const member = await db.member.findUnique({
    where: { clerkUserId: userId },
    select: { role: true },
  });
  if (!member) return NextResponse.redirect(new URL("/bienvenue", request.url));

  const [expectedRole] = matched;
  if (member.role === expectedRole) return;

  const nextPath = request.nextUrl.pathname.replace(spacePrefix(expectedRole), spaceHome(member.role));
  const url = new URL(nextPath || spaceHome(member.role), request.url);
  url.search = request.nextUrl.search;
  return NextResponse.redirect(url);
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
