import { gateReason, MarketGate } from "@/components/market-gate";
import { MarketHero, MarketTabs } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { publishMarket } from "@/lib/market-actions";
import { MARKET_KIND_HINTS, MARKET_KIND_LABELS, MARKET_KINDS } from "@/lib/market-constants";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Publier un marché" };

export default async function PublishMarketPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const member = await getMember();
  const reason = gateReason(member);
  const initialKind = one(sp.type);

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        title="Publiez votre besoin"
        text="Appel d’offres, demande de cotation ou commande : décrivez clairement votre besoin pour recevoir des réponses de qualité."
      />
      <MarketTabs current="publier" />
      {reason ? (
        <MarketGate reason={reason} next="/marches/publier" />
      ) : (
        <form action={publishMarket} className="card mx-auto grid max-w-3xl gap-4 p-5 sm:p-7">
          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-semibold text-navy">Type de marché</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {MARKET_KINDS.map((kind) => (
                <label
                  key={kind}
                  className="flex cursor-pointer flex-col gap-1 rounded-2xl border border-line bg-white p-3 text-sm has-[:checked]:border-blue has-[:checked]:bg-blue/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue"
                >
                  <span className="flex items-center gap-2 font-bold text-navy">
                    <input type="radio" name="kind" value={kind} defaultChecked={initialKind ? initialKind === kind : kind === "appel_offres"} required />
                    {MARKET_KIND_LABELS[kind]}
                  </span>
                  <span className="text-xs leading-5 text-ink/60">{MARKET_KIND_HINTS[kind]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="field">
            <span>Titre</span>
            <input name="title" required minLength={5} maxLength={140} placeholder="Fourniture de 200 ordinateurs pour un programme de formation" />
          </label>
          <label className="field">
            <span>Description du besoin</span>
            <textarea name="description" required minLength={20} maxLength={4000} placeholder="Contexte, périmètre, livrables attendus…" />
          </label>
          <label className="field">
            <span>Cahier des charges (optionnel)</span>
            <textarea name="specs" maxLength={8000} rows={6} placeholder="Spécifications techniques, critères de sélection, conditions de livraison, pièces à fournir…" />
          </label>
          <label className="field">
            <span>Lien vers le cahier des charges (optionnel)</span>
            <input name="specsUrl" type="url" maxLength={400} placeholder="https://…" />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>Secteur</span>
              <select name="sector" defaultValue="">
                <option value="">Non précisé</option>
                {SECTORS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Ville</span>
              <input name="city" maxLength={80} placeholder="Abidjan" />
            </label>
            <label className="field">
              <span>Budget estimé (FCFA, optionnel)</span>
              <input name="budget" inputMode="numeric" placeholder="5000000" />
            </label>
            <label className="field">
              <span>Quantité ou volume (optionnel)</span>
              <input name="quantity" maxLength={120} placeholder="200 unités" />
            </label>
            <label className="field sm:col-span-2">
              <span>Date limite de réponse (optionnel)</span>
              <input name="deadline" type="date" />
            </label>
          </div>

          <SubmitButton variant="btn btn-green w-fit">Publier le marché</SubmitButton>
        </form>
      )}
    </PublicFrame>
  );
}
