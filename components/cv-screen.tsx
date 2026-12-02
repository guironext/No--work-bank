import Link from "next/link";
import { CvDocument } from "@/components/cv-document";
import { PrintButton } from "@/components/print-button";
import { Flash } from "@/components/ui";
import { saveMyCv } from "@/lib/actions";
import { profileBundle } from "@/lib/data";
import { requireMember } from "@/lib/member";
import { profileHref } from "@/lib/space";

function savedStatus(member: { cvGeneratedAt: Date | null; cvValidatedAt: Date | null }) {
  if (!member.cvGeneratedAt) return "Votre CV n’est pas encore enregistré.";
  const date = member.cvGeneratedAt.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  return member.cvValidatedAt
    ? `CV enregistré le ${date} et validé par un manager.`
    : `CV enregistré le ${date} : en attente de validation par un manager.`;
}

export async function CvScreen({ error, ok }: { error?: string; ok?: string } = {}) {
  const member = await requireMember();
  const bundle = await profileBundle(member.id);
  const canSave = member.role === "candidat";
  return (
    <div className="grid gap-4">
      <div id="generer" className="no-print flex scroll-mt-24 flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link className="btn btn-ghost" href={profileHref(member.role)}>
            Retour
          </Link>
          <p className="text-sm text-ink/70">
            « Générer mon CV » télécharge le PDF. « Ouvrir le PDF » l&apos;affiche dans un onglet, où vous pouvez l&apos;enregistrer ou
            l&apos;imprimer.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canSave ? (
            <form action={saveMyCv}>
              <button type="submit" className="btn btn-gold">
                Enregistrer mon CV
              </button>
            </form>
          ) : null}
          <a className="btn" href="/api/cv/pdf" download>
            Générer mon CV
          </a>
          <a className="btn btn-ghost" href="/api/cv/pdf?mode=view" target="_blank" rel="noopener">
            Ouvrir le PDF
          </a>
          <PrintButton label="Imprimer" />
        </div>
      </div>
      <div className="no-print grid gap-3">
        <Flash error={error} ok={ok} />
        {canSave ? <p className="text-sm font-semibold text-navy/80">{savedStatus(member)}</p> : null}
      </div>
      <CvDocument member={member} {...bundle} showContacts />
    </div>
  );
}
