import Link from "next/link";
import { MarketCard, MarketHero, MarketTabs } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { Empty, Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { MARKET_KIND_LABELS, MARKET_KINDS } from "@/lib/market-constants";
import { listMarkets, marketStats } from "@/lib/markets";

export const instant = false;
export const metadata = { title: "NOÉ Markets" };

export default async function MarketsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const kind = one(sp.type);
  const q = one(sp.q);
  const city = one(sp.ville);
  const sector = one(sp.secteur);
  const status = one(sp.statut);
  const [markets, stats] = await Promise.all([
    listMarkets({ kind, q, city, sector, status }),
    marketStats(),
  ]);

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        title="Accédez aux marchés, trouvez vos partenaires"
        text="Appels d’offres, demandes de cotation et commandes : publiez vos besoins, répondez aux marchés ouverts et développez vos relations de sous-traitance."
      >
        <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
          <strong className="text-white">{stats.open}</strong> marchés ouverts
        </span>
        <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
          <strong className="text-white">{stats.awarded}</strong> attribués
        </span>
        <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
          <strong className="text-white">{stats.providers}</strong> prestataires
        </span>
      </MarketHero>
      <MarketTabs current="marches" />

      <form action="/marches" className="card mb-6 grid gap-3 p-4 md:grid-cols-6" role="search">
        <label className="field md:col-span-2">
          <span>Mot-clé</span>
          <input name="q" defaultValue={q} placeholder="fourniture, maçonnerie, logiciel…" />
        </label>
        <label className="field">
          <span>Type</span>
          <select name="type" defaultValue={kind}>
            <option value="">Tous</option>
            {MARKET_KINDS.map((item) => (
              <option key={item} value={item}>
                {MARKET_KIND_LABELS[item]}
              </option>
            ))}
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
        <label className="field">
          <span>Statut</span>
          <select name="statut" defaultValue={status}>
            <option value="">Tous</option>
            <option value="ouvert">Ouverts</option>
            <option value="attribue">Attribués</option>
            <option value="clos">Clos</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-6">
          <button className="btn" type="submit">
            Rechercher
          </button>
          <Link className="btn btn-ghost" href="/marches">
            Réinitialiser
          </Link>
          <Link className="btn btn-green md:ml-auto" href="/marches/publier">
            Publier un marché
          </Link>
        </div>
      </form>

      {markets.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {markets.map((market) => (
            <MarketCard key={market.id} market={market} />
          ))}
        </div>
      ) : (
        <Empty
          title="Aucun marché ne correspond à ces critères"
          text="Modifiez votre recherche ou publiez le premier marché."
        />
      )}
    </PublicFrame>
  );
}
