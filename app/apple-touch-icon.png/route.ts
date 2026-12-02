// Safari et iOS demandent ce fichier tout seuls. Sans route dédiée, la requête
// tombait dans /[space] (le proxy ignore les .png) et provoquait une erreur 500.
export function GET(request: Request) {
  return Response.redirect(new URL("/brand/logo.jpg", request.url), 308);
}
