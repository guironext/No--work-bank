import Link from "next/link";
import { canTrade } from "@/lib/market-constants";

type GateMember = { role: string; approvalStatus: string } | null;

export type GateReason = "anon" | "pending" | "forbidden" | null;

export function gateReason(member: GateMember): GateReason {
  if (!member) return "anon";
  if (member.approvalStatus !== "approved") return "pending";
  return canTrade(member) ? null : "forbidden";
}

/** Message d’accès affiché quand le visiteur ne peut pas publier ou répondre. */
export function MarketGate({ reason, next }: { reason: GateReason; next: string }) {
  if (reason === "anon") {
    return (
      <div className="card px-5 py-8 text-center">
        <p className="font-semibold text-navy">Connectez-vous pour continuer</p>
        <p className="mt-1 text-sm text-ink/65">Un compte NOÉ est nécessaire pour publier ou répondre à un marché.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link className="btn" href={`/sign-in?redirect_url=${encodeURIComponent(next)}`}>
            Se connecter
          </Link>
          <Link className="btn btn-ghost" href="/sign-up">
            Créer mon compte
          </Link>
        </div>
      </div>
    );
  }
  if (reason === "pending") {
    return (
      <div className="card px-5 py-8 text-center">
        <p className="font-semibold text-navy">Compte en attente de validation</p>
        <p className="mt-1 text-sm text-ink/65">Vous pourrez publier et répondre dès l’approbation de votre compte.</p>
      </div>
    );
  }
  if (reason === "forbidden") {
    return (
      <div className="card px-5 py-8 text-center">
        <p className="font-semibold text-navy">Réservé aux entreprises et aux organisations</p>
        <p className="mt-1 text-sm text-ink/65">
          Les comptes candidats peuvent consulter les marchés. Pour publier ou répondre, utilisez un compte entreprise,
          centre de formations ou formateur.
        </p>
      </div>
    );
  }
  return null;
}
