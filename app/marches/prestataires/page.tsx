import Link from "next/link";
import { MarketHero, MarketTabs, Stars } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { Empty, Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { listProviders } from "@/lib/markets";

export const instant = false;
export const metadata = { title: "Fournisseurs et sous-traitants" };

export default async function ProvidersPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const kind = one(sp.type);
  const q = one(sp.q);
  const city = one(sp.ville);
  const sector = one(sp.secteur);
  const providers = await listProviders({ kind, q, city, sector });

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        title="Fournisseurs et sous-traitants"
        text="Trouvez des partenaires fiables, consultez leur activité et leur évaluation, puis invitez-les à répondre à vos marchés."
      />
      <MarketTabs current="prestataires" />

      <form action="/marches/prestataires" className="card mb-6 grid gap-3 p-4 md:grid-cols-5" role="search">
        <label className="field md:col-span-2">
          <span>Mot-clé</span>
          <input name="q" defaultValue={q} placeholder="matériel, peinture, ingénierie…" />
        </label>
        <label className="field">
          <span>Je cherche un</span>
          <select name="type" defaultValue={kind}>
            <option value="">Fournisseur ou sous-traitant</option>
            <option value="fournisseur">Fournisseur</option>
            <option value="sous_traitant">Sous-traitant</option>
          </select>
        </label>
        <label className="field">
          <span>Secteur</span>
          <select name="secteur" defaultValue={sector}>
            <option value="">Tous</option>
            {SECTORS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Ville</span>
          <input name="ville" defaultValue={city} placeholder="Abidjan" />
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-5">
          <button className="btn" type="submit">
            Rechercher
          </button>
          <Link className="btn btn-ghost" href="/marches/prestataires">
            Réinitialiser
          </Link>
          <Link className="btn btn-green md:ml-auto" href="/marches/mon-espace#fiche">
            Référencer mon entreprise
          </Link>
        </div>
      </form>

      {providers.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {providers.map((provider) => (
            <article key={provider.id} className="card flex min-w-0 flex-col p-4 sm:p-5">
              <div className="flex flex-wrap gap-2">
                {provider.isSupplier ? <span className="chip chip-green">Fournisseur</span> : null}
                {provider.isSubcontractor ? <span className="chip chip-gold">Sous-traitant</span> : null}
              </div>
              <h3 className="mt-3 break-words text-lg font-bold text-navy">{provider.name}</h3>
              <p className="mt-1 text-xs font-semibold text-ink/55">
                {[provider.sector, provider.city].filter(Boolean).join(" · ") || "Secteur non précisé"}
              </p>
              <div className="mt-2">
                {provider.rating ? (
                  <Stars value={provider.rating.average} count={provider.rating.count} />
                ) : (
                  <span className="text-xs text-ink/50">Pas encore évalué</span>
                )}
              </div>
              <p className="mt-3 line-clamp-4 text-sm leading-6 text-ink/70">{provider.description}</p>
              {provider.contact ? (
                <p className="mt-auto border-t border-line pt-3 text-xs font-semibold break-words text-blue">{provider.contact}</p>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title="Aucun prestataire ne correspond à ces critères"
          text="Élargissez la recherche, ou référencez votre entreprise depuis votre espace."
        />
      )}
    </PublicFrame>
  );
}
