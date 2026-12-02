import Link from "next/link";
import {
  BarList,
  Delta,
  FilterBar,
  GeoTable,
  IntelTabs,
  KpiCard,
  MonthChart,
  Panel,
  PrivacyNotice,
  Section,
  TensionBadge,
  Value,
} from "@/components/intelligence-ui";
import { MarketHero } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { getOverview, parseFilters } from "@/lib/intelligence";
import { MIN_GROUP, formatInt } from "@/lib/intelligence-constants";

export const instant = false;
export const metadata = { title: "NOÉ Intelligence" };

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

export default async function IntelligencePage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFilters(await props.searchParams);
  const data = await getOverview(filters);
  const { jobs, market, insertion, entrepreneurship: biz } = data;
  const scope = [
    filters.country ? (data.countries.find((country) => country.code === filters.country)?.name ?? filters.country) : "Tous les pays",
    filters.sector || "Tous les secteurs",
    data.rangeLabel,
  ].join(" · ");
  const query = new URLSearchParams(
    Object.entries({ pays: filters.country, secteur: filters.sector, demo: filters.demo ? "1" : "" }).filter(([, value]) => value),
  ).toString();
  const reportHref = `/intelligence/rapports${query ? `?${query}` : ""}`;

  return (
    <PublicFrame>
      <MarketHero
        kicker="NOÉ INTELLIGENCE"
        title="Comprendre l’emploi et l’économie"
        text="Métiers recherchés, compétences en tension, secteurs porteurs, insertion professionnelle, entrepreneuriat : des indicateurs agrégés et anonymisés pour éclairer les décisions."
      >
        <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/90">{scope}</span>
      </MarketHero>
      <IntelTabs current="indicateurs" />
      <div className="mb-6">
        <PrivacyNotice />
      </div>
      <FilterBar action="/intelligence" filters={filters} countries={data.countries} />

      <div className="grid gap-10 sm:gap-12">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          {data.kpis.map((kpi) => (
            <KpiCard key={kpi.id} kpi={kpi} showDelta={filters.range !== "tout"} />
          ))}
        </div>

        {/* 1. Métiers recherchés */}
        <Section
          id="metiers"
          index={1}
          title="Métiers recherchés"
          text={`${formatInt(jobs.totalOffers)} offres pour ${formatInt(jobs.totalOpenings)} postes, soit ${formatInt(jobs.distinctTitles)} intitulés de métier distincts sur la période.`}
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Demandés par les employeurs (postes à pourvoir)">
              <BarList
                tone="blue"
                empty="Aucune offre publiée sur cette période."
                rows={jobs.top.map((row) => ({
                  label: row.label,
                  value: row.openings,
                  note: `${row.offers} offre${row.offers > 1 ? "s" : ""}`,
                }))}
              />
            </Panel>
            <Panel title="Recherchés par les candidats (alertes emploi)">
              <BarList
                tone="gold"
                empty="Pas encore assez de recherches pour publier cet indicateur."
                rows={jobs.seekerSearches.rows.slice(0, 10).map((row) => ({ label: row.label, value: row.count }))}
                other={jobs.seekerSearches.other}
              />
            </Panel>
          </div>
        </Section>

        {/* 2. Compétences en tension */}
        <Section
          id="tensions"
          index={2}
          title="Compétences en tension"
          text={`Rapport entre les offres qui demandent une compétence et les profils qui la déclarent. Sous ${MIN_GROUP} profils, l’effectif n’est pas affiché et la tension est considérée comme forte.`}
          badge="Anonymisé"
        >
          {data.tension.length === 0 ? (
            <p className="card px-5 py-8 text-center text-sm text-ink/60">Aucune compétence requise n’est encore renseignée dans les offres de cette période.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.tension.map((row) => (
                <article key={row.label} className="card flex min-w-0 flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="min-w-0 break-words font-bold text-navy">{row.label}</h3>
                    <TensionBadge level={row.level} />
                  </div>
                  <dl className="grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs">
                    <div>
                      <dt className="text-ink/50">Offres</dt>
                      <dd className="text-lg font-bold text-navy">{row.offers}</dd>
                    </div>
                    <div>
                      <dt className="text-ink/50">Profils</dt>
                      <dd className="text-lg font-bold text-navy">
                        <Value value={row.profiles} />
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </Section>

        {/* 3. Offres et demandes d'emploi */}
        <Section
          id="offres-demandes"
          index={3}
          title="Offres et demandes d’emploi"
          text="Mise en regard de ce que publient les employeurs et de ce que cherchent les candidats."
        >
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Offres publiées</p>
              <p className="display mt-1 text-3xl text-navy">{formatInt(market.offersTotal)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Chercheurs d’emploi</p>
              <p className="display mt-1 text-3xl text-navy">
                <Value value={market.seekers} />
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Profils par poste ouvert</p>
              <p className="display mt-1 text-3xl text-navy">{market.seekersPerOpening ?? "—"}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Candidatures par offre</p>
              <p className="display mt-1 text-3xl text-navy">{market.applicationsPerOffer ?? "—"}</p>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Évolution sur 6 mois">
              <MonthChart months={market.months} />
            </Panel>
            <Panel title="Offres par type de contrat">
              <BarList tone="blue" rows={market.byContract.map((row) => ({ label: row.label, value: row.count }))} empty="Aucune offre sur cette période." />
            </Panel>
            <Panel title="Niveau d’études demandé (offres)">
              <BarList tone="navy" rows={market.byEducation.map((row) => ({ label: row.label, value: row.count }))} empty="Le niveau d’études n’est pas encore renseigné." />
            </Panel>
            <Panel title="Disponibilité des candidats">
              <BarList
                tone="green"
                rows={market.seekerAvailability.rows.map((row) => ({ label: row.label, value: row.count }))}
                other={market.seekerAvailability.other}
                empty="Pas encore assez de profils pour publier cet indicateur."
              />
            </Panel>
            <Panel title="Niveau d’études des candidats" className="lg:col-span-2">
              <BarList
                tone="green"
                rows={market.seekerEducation.rows.map((row) => ({ label: row.label, value: row.count }))}
                other={market.seekerEducation.other}
                empty="Pas encore assez de profils pour publier cet indicateur."
              />
            </Panel>
          </div>
        </Section>

        {/* 4. Cartographie */}
        <Section
          id="cartographie"
          index={4}
          title="Cartographie des opportunités économiques"
          text="Opportunités actuellement ouvertes par ville : offres d’emploi, marchés, projets à financer, opportunités et formations. Plus la case est foncée, plus l’activité est dense."
        >
          <GeoTable rows={data.geo.rows} max={data.geo.max} />
        </Section>

        {/* 5. Secteurs porteurs */}
        <Section
          id="secteurs"
          index={5}
          title="Secteurs porteurs"
          text="Indice de dynamisme = offres d’emploi + 2 × marchés + 2 × projets sur la période, comparé à la période précédente de même durée."
        >
          {data.sectors.length === 0 ? (
            <p className="card px-5 py-8 text-center text-sm text-ink/60">Aucun secteur n’a encore assez d’activité sur cette période.</p>
          ) : (
            <ol className="grid gap-3 md:grid-cols-2">
              {data.sectors.map((row, index) => (
                <li key={row.label} className="card flex min-w-0 flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-navy/8 text-xs font-bold text-navy">{index + 1}</span>
                      <h3 className="min-w-0 break-words font-bold text-navy">{row.label}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {row.rising ? <span className="chip chip-green">Porteur</span> : null}
                      <Delta value={row.delta} />
                    </div>
                  </div>
                  <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-navy/8">
                    <div className="h-full rounded-full bg-green" style={{ width: `${Math.max(4, Math.round((row.score / data.sectors[0].score) * 100))}%` }} />
                  </div>
                  <p className="text-xs text-ink/60">
                    Indice <strong className="text-navy">{row.score}</strong> · {plural(row.jobs, "offre")} ({plural(row.openings, "poste")}) ·{" "}
                    {plural(row.markets, "marché")} · {plural(row.projects, "projet")}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Section>

        {/* 6. Insertion professionnelle */}
        <Section
          id="insertion"
          index={6}
          title="Indicateurs d’insertion professionnelle"
          text="Suivi du parcours des candidatures, de l’envoi jusqu’au recrutement confirmé."
          badge="Anonymisé"
        >
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ["Candidatures", <Value key="a" value={insertion.applications} />],
              ["Candidats distincts", <Value key="b" value={insertion.applicants} />],
              ["Candidatures menant à un entretien", <Value key="c" value={insertion.interviewRate} suffix=" %" />],
              ["Candidatures retenues", <Value key="d" value={insertion.retainedRate} suffix=" %" />],
              ["Recrutements confirmés", <Value key="e" value={insertion.hires} />],
              ["Délai moyen de recrutement", <Value key="f" value={insertion.delayDays} suffix=" j" />],
              ["Profils professionnels vérifiés", <Value key="g" value={insertion.verifiedProfiles} suffix=" %" />],
            ].map(([label, value]) => (
              <div key={String(label)} className="card p-4">
                <p className="text-xs font-semibold text-ink/60">{label}</p>
                <p className="display mt-1 text-3xl text-navy">{value}</p>
              </div>
            ))}
          </div>
          <Panel title="Taux de candidatures retenues selon le niveau d’études">
            <BarList
              tone="green"
              suffix=" %"
              rows={insertion.byEducation.map((row) => ({
                label: row.label,
                value: row.rate,
                note: `${row.applicants} candidats`,
              }))}
              empty="Pas encore assez de candidats par niveau d’études pour publier cet indicateur."
            />
            {insertion.hiddenEducation ? (
              <p className="mt-3 text-xs text-ink/50">Les niveaux comptant moins de {MIN_GROUP} candidats ne sont pas affichés.</p>
            ) : null}
          </Panel>
        </Section>

        {/* 7. Projets entrepreneuriaux */}
        <Section
          id="entrepreneuriat"
          index={7}
          title="Statistiques sur les projets entrepreneuriaux"
          text="Projets présentés sur NOÉ Invest et marchés publiés sur NOÉ Markets. NOÉ ne collecte aucun fonds : ces chiffres décrivent uniquement la mise en relation."
        >
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Projets présentés</p>
              <p className="display mt-1 text-3xl text-navy">{formatInt(biz.projects)}</p>
              <p className="mt-1 text-[11px] text-ink/45">{biz.open} en recherche de partenaire</p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Partenariats conclus</p>
              <p className="display mt-1 text-3xl text-navy">{formatInt(biz.partnerships)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Besoin médian estimé</p>
              <p className="display mt-1 text-2xl text-navy sm:text-3xl">{biz.medianNeed ? `${formatInt(biz.medianNeed)} FCFA` : "—"}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-semibold text-ink/60">Comptes entreprise</p>
              <p className="display mt-1 text-3xl text-navy">
                <Value value={biz.entrepreneurs} />
              </p>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title="Par stade d’avancement">
              <BarList tone="blue" rows={biz.byStage.map((row) => ({ label: row.label, value: row.count }))} empty="Aucun projet sur cette période." />
            </Panel>
            <Panel title="Par type de partenariat">
              <BarList tone="gold" rows={biz.byNeed.map((row) => ({ label: row.label, value: row.count }))} empty="Aucun projet sur cette période." />
            </Panel>
            <Panel title="Par secteur">
              <BarList tone="green" rows={biz.bySector.map((row) => ({ label: row.label, value: row.count }))} empty="Aucun projet sur cette période." />
            </Panel>
            <Panel title="Mises en relation">
              <BarList tone="navy" rows={biz.funnel.map((row) => ({ label: row.label, value: row.count }))} empty="Aucune mise en relation." />
              <p className="mt-3 text-xs text-ink/50">Les valeurs inférieures à {MIN_GROUP} sont masquées.</p>
            </Panel>
            <Panel title="Investisseurs référencés">
              <BarList
                tone="navy"
                rows={biz.investors.rows.map((row) => ({ label: row.label, value: row.count }))}
                other={biz.investors.other}
                empty="Pas encore assez d’investisseurs pour publier cet indicateur."
              />
            </Panel>
            <Panel title="Marchés (NOÉ Markets)">
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-ink/50">Publiés</dt>
                  <dd className="text-xl font-bold text-navy">{biz.marketsPublished}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/50">Attribués</dt>
                  <dd className="text-xl font-bold text-navy">{biz.marketsAwarded}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/50">Taux d’attribution</dt>
                  <dd className="text-xl font-bold text-navy">{biz.awardRate === null ? "—" : `${biz.awardRate} %`}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/50">Offres par marché</dt>
                  <dd className="text-xl font-bold text-navy">{biz.bidsPerMarket ?? "—"}</dd>
                </div>
              </dl>
            </Panel>
          </div>
        </Section>

        {/* 8 & 9. Rapports et tableaux de bord */}
        <section id="rapports" aria-labelledby="rapports-title" className="grid gap-4 md:grid-cols-2">
          <div className="card flex flex-col gap-3 p-5 sm:p-6">
            <span className="grid size-9 place-items-center rounded-xl bg-navy text-sm font-bold text-white">08</span>
            <h2 id="rapports-title" className="text-xl font-bold text-navy">
              Rapports périodiques
            </h2>
            <p className="text-sm leading-6 text-ink/65">
              Générez un rapport mensuel, trimestriel ou annuel par pays et par secteur, comparé à la période précédente. Impression et export CSV.
            </p>
            <Link className="btn btn-green mt-auto self-start" href={reportHref}>
              Ouvrir les rapports
            </Link>
          </div>
          <div className="card flex flex-col gap-3 p-5 sm:p-6">
            <span className="grid size-9 place-items-center rounded-xl bg-navy text-sm font-bold text-white">09</span>
            <h2 className="text-xl font-bold text-navy">Tableaux de bord décisionnels</h2>
            <p className="text-sm leading-6 text-ink/65">
              Les managers disposent d’un tableau de bord de pilotage : variations, alertes, files de validation et qualité des données.
            </p>
            <Link className="btn btn-ghost mt-auto self-start" href="/manager/intelligence">
              Accès managers
            </Link>
          </div>
        </section>

        <section id="methode" aria-labelledby="methode-title" className="card p-5 sm:p-6">
          <h2 id="methode-title" className="text-lg font-bold text-navy">
            Méthode et confidentialité
          </h2>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-ink/70">
            <li>
              <strong className="text-navy">Sources :</strong> offres publiées, candidatures, profils et compétences déclarées, alertes emploi, marchés, projets et
              investisseurs validés, opportunités et formations validées.
            </li>
            <li>
              <strong className="text-navy">Anonymisation :</strong> seules des données agrégées sont calculées. Les noms, e-mails et contenus de profil ne sont jamais
              chargés. Les comptes en cours de suppression sont exclus.
            </li>
            <li>
              <strong className="text-navy">Seuil :</strong> tout groupe de moins de {MIN_GROUP} personnes est masqué ou fusionné dans « Autres », y compris lorsqu’une
              soustraction permettrait de le déduire.
            </li>
            <li>
              <strong className="text-navy">Filtres :</strong> le filtre secteur s’applique aux offres, marchés et projets ; pour les profils, il retient ceux dont
              le domaine contient le secteur. Les données de démonstration sont exclues par défaut.
            </li>
          </ul>
        </section>
      </div>
    </PublicFrame>
  );
}
