import Link from "next/link";
import { InvestNotice, InvestTabs, ProjectCard } from "@/components/invest-ui";
import { MarketHero } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { Empty, Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { investStats, listPublicProjects } from "@/lib/invest";
import { STAGE_LABELS, STAGES } from "@/lib/invest-constants";

export const instant = false;
export const metadata = { title: "NOÉ Invest" };

export default async function InvestPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const q = one(sp.q);
  const sector = one(sp.secteur);
  const stage = one(sp.stade);
  const city = one(sp.ville);
  const [projects, stats] = await Promise.all([listPublicProjects({ q, sector, stage, city }), investStats()]);

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        kicker="NOÉ INVEST"
        title="Rencontrez vos partenaires financiers"
        text="Présentez votre projet, identifiez des investisseurs potentiels et demandez une mise en relation. Les échanges se font directement entre les parties."
      >
        <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
          <strong className="text-white">{stats.projects}</strong> projets en recherche
        </span>
        <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
          <strong className="text-white">{stats.investors}</strong> investisseurs
        </span>
        <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">
          <strong className="text-white">{stats.partnerships}</strong> partenariats conclus
        </span>
      </MarketHero>
      <InvestTabs current="projets" />
      <div className="mb-6">
        <InvestNotice />
      </div>

      <form action="/invest" className="card mb-6 grid gap-3 p-4 md:grid-cols-5" role="search">
        <label className="field md:col-span-2">
          <span>Mot-clé</span>
          <input name="q" defaultValue={q} placeholder="agriculture, application, énergie solaire…" />
        </label>
        <label className="field">
          <span>Stade</span>
          <select name="stade" defaultValue={stage}>
            <option value="">Tous</option>
            {STAGES.map((item) => (
              <option key={item} value={item}>
                {STAGE_LABELS[item]}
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
        <div className="flex flex-wrap gap-2 md:col-span-5">
          <button className="btn" type="submit">
            Rechercher
          </button>
          <Link className="btn btn-ghost" href="/invest">
            Réinitialiser
          </Link>
          <Link className="btn btn-green md:ml-auto" href="/invest/publier">
            Présenter mon projet
          </Link>
        </div>
      </form>

      {projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <Empty
          title="Aucun projet ne correspond à ces critères"
          text="Les projets apparaissent ici après validation par nos managers."
        />
      )}
    </PublicFrame>
  );
}
