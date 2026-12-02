import Link from "next/link";
import { canBeInvestor, canPresentProject } from "@/lib/invest-constants";

type GateMember = { role: string; approvalStatus: string } | null;
export type InvestGateReason = "anon" | "pending" | "forbidden" | null;

export function investGateReason(member: GateMember, need: "owner" | "investor" | "any"): InvestGateReason {
  if (!member) return "anon";
  if (member.approvalStatus !== "approved") return "pending";
  const owner = canPresentProject(member);
  const investor = canBeInvestor(member);
  if (need === "owner") return owner ? null : "forbidden";
  if (need === "investor") return investor ? null : "forbidden";
  return owner || investor ? null : "forbidden";
}

export function InvestGate({ reason, need, next }: { reason: InvestGateReason; need: "owner" | "investor" | "any"; next: string }) {
  if (!reason) return null;
  if (reason === "anon") {
    return (
      <div className="card px-5 py-8 text-center">
        <p className="font-semibold text-navy">Connectez-vous pour continuer</p>
        <p className="mt-1 text-sm text-ink/65">Un compte NOÉ est nécessaire pour accéder à cette fonctionnalité.</p>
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
        <p className="mt-1 text-sm text-ink/65">Cette fonctionnalité sera disponible dès l’approbation de votre compte.</p>
      </div>
    );
  }
  return (
    <div className="card px-5 py-8 text-center">
      <p className="font-semibold text-navy">
        {need === "investor"
          ? "Réservé aux comptes entreprise"
          : need === "owner"
            ? "Réservé aux porteurs de projet"
            : "Réservé aux porteurs de projet et aux investisseurs"}
      </p>
      <p className="mt-1 text-sm text-ink/65">
        {need === "investor"
          ? "Utilisez un compte entreprise pour vous présenter comme investisseur et demander des mises en relation."
          : "Les comptes entreprise, centre de formations ou formateur peuvent présenter un projet."}
      </p>
    </div>
  );
}
