import { InvestGate, investGateReason } from "@/components/invest-gate";
import { InvestNotice, InvestTabs } from "@/components/invest-ui";
import { MarketHero } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { publishProject } from "@/lib/invest-actions";
import { INVEST_ACK, NEED_LABELS, NEED_TYPES, STAGE_LABELS, STAGES } from "@/lib/invest-constants";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Présenter un projet" };

export default async function PublishProjectPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const member = await getMember();
  const reason = investGateReason(member, "owner");

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        kicker="NOÉ INVEST"
        title="Présentez votre besoin de financement"
        text="Décrivez votre projet. Le résumé est public après validation ; le dossier complet n’est partagé qu’avec les partenaires que vous acceptez."
      />
      <InvestTabs current="publier" />
      {reason ? (
        <InvestGate reason={reason} need="owner" next="/invest/publier" />
      ) : (
        <form action={publishProject} className="card mx-auto grid max-w-3xl gap-4 p-5 sm:p-7">
          <InvestNotice compact />
          <label className="field">
            <span>Nom du projet</span>
            <input name="title" required minLength={5} maxLength={140} placeholder="Unité de transformation de manioc à Bouaké" />
          </label>
          <label className="field">
            <span>Résumé public</span>
            <textarea name="summary" required minLength={30} maxLength={800} rows={4} placeholder="Problème, solution, marché visé, état d’avancement…" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>Stade du projet</span>
              <select name="stage" defaultValue="demarrage" required>
                {STAGES.map((item) => (
                  <option key={item} value={item}>
                    {STAGE_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Type de partenariat recherché</span>
              <select name="needType" defaultValue="partenariat" required>
                {NEED_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {NEED_LABELS[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Besoin estimé (FCFA, optionnel)</span>
              <input name="needAmount" inputMode="numeric" placeholder="25000000" />
            </label>
            <label className="field">
              <span>Secteur</span>
              <select name="sector" defaultValue="">
                <option value="">Non précisé</option>
                {SECTORS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="field sm:col-span-2">
              <span>Ville</span>
              <input name="city" maxLength={80} placeholder="Abidjan" />
            </label>
          </div>
          <fieldset className="grid gap-4 rounded-2xl border border-line bg-paper p-4">
            <legend className="px-1 text-sm font-semibold text-navy">Dossier complet (confidentiel)</legend>
            <p className="text-xs leading-5 text-ink/65">
              Visible uniquement par vous et par les investisseurs dont vous avez accepté la mise en relation.
            </p>
            <label className="field">
              <span>Détails du projet</span>
              <textarea name="dossier" maxLength={8000} rows={6} placeholder="Modèle économique, chiffres clés, équipe, utilisation prévue des ressources…" />
            </label>
            <label className="field">
              <span>Lien vers le dossier (optionnel)</span>
              <input name="dossierUrl" type="url" maxLength={400} placeholder="https://…" />
            </label>
          </fieldset>
          <label className="flex items-start gap-3 text-sm leading-6 text-ink/80">
            <input type="checkbox" name="acknowledged" required className="mt-1.5 size-4" />
            <span>{INVEST_ACK}</span>
          </label>
          <SubmitButton variant="btn btn-green w-fit">Soumettre mon projet</SubmitButton>
        </form>
      )}
    </PublicFrame>
  );
}
