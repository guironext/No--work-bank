// Variante historique demandée par d'anciennes versions de Safari et d'iOS.
export function GET(request: Request) {
  return Response.redirect(new URL("/brand/logo.jpg", request.url), 308);
}
