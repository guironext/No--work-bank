import Link from "next/link";
import { BarList, Delta, FilterBar, KpiCard, Panel, PrivacyNotice, TensionBadge, Value } from "@/components/intelligence-ui";
import { roleLabel } from "@/lib/constants";
import { buildAlerts, getBoardExtras, getOverview, parseFilters, type Alert } from "@/lib/intelligence";

export const instant = false;
export const metadata = { title: "Intelligence" };

const ALERT_TONE: Record<Alert["tone"], string> = {
  red: "border-red-200 bg-red-50 text-red-800",
  gold: "border-gold/40 bg-gold/10 text-[#5f4108]",
  green: "border-green/25 bg-green/10 text-leaf",
};
const ALERT_ICON: Record<Alert["tone"], string> = { red: "!", gold: "!", green: "✓" };

export default async function ManagerIntelligencePage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFilters(await props.searchParams);
  const [overview, extras] = await Promise.all([getOverview(filters), getBoardExtras()]);
  const alerts = buildAlerts(overview, extras);
  const backlog = extras.queues.reduce((sum, queue) => sum + queue.count, 0);
  const query = new URLSearchParams(
    Object.entries({ pays: filters.country, secteur: filters.sector, demo: filters.demo ? "1" : "" }).filter(([, value]) => value),
  ).toString();

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 pb-4 sm:gap-8">
      <header className="relative isolate overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-navy via-blue to-[#0c6b30] p-5 text-white shadow-xl shadow-navy/10 sm:rounded-[1.75rem] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full border-[28px] border-white/10 sm:size-80" />
        <div className="relative min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-[#f3c56a] uppercase sm:text-xs">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f3c56a]" />
            Espace Manager · NOÉ Intelligence
          </p>
          <h1 className="display mt-3 text-[1.8rem] leading-tight sm:mt-4 sm:text-4xl">Tableau de bord décisionnel</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75 sm:mt-3 sm:text-base">
            Pilotez l’emploi, les marchés et l’entrepreneuriat à partir de données agrégées et anonymisées : variations, alertes, files de validation et qualité
            des données.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-white/90">
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">{overview.rangeLabel}</span>
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{backlog}</strong> validations en attente
            </span>
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{alerts.length}</strong> alerte{alerts.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </header>

      <PrivacyNotice compact />
      <FilterBar action="/manager/intelligence" filters={filters} countries={overview.countries} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {overview.kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} showDelta={filters.range !== "tout"} />
        ))}
      </div>

      <section aria-labelledby="alerts-title" className="grid gap-3">
        <h2 id="alerts-title" className="text-xl font-bold text-navy sm:text-2xl">
          Alertes
        </h2>
        {alerts.length === 0 ? (
          <p className="card px-5 py-6 text-center text-sm text-ink/60">Aucune alerte : les indicateurs sont dans la normale ou manquent de données.</p>
        ) : (
          <ul className="grid gap-2.5">
            {alerts.map((alert) => (
              <li key={alert.text}>
                <Link
                  href={alert.href}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 text-sm leading-6 transition hover:-translate-y-0.5 hover:shadow-md ${ALERT_TONE[alert.tone]}`}
                >
                  <span aria-hidden="true" className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-current/15 text-xs font-bold">
                    {ALERT_ICON[alert.tone]}
                  </span>
                  {alert.text}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="focus-title" className="grid gap-4 lg:grid-cols-3">
        <h2 id="focus-title" className="sr-only">
          Aperçu des analyses
        </h2>
        <Panel title="Métiers les plus recherchés">
          <BarList
            tone="blue"
            empty="Aucune offre sur la période."
            rows={overview.jobs.top.slice(0, 5).map((row) => ({ label: row.label, value: row.openings, note: `${row.offers} offre${row.offers > 1 ? "s" : ""}` }))}
          />
          <Link className="mt-4 inline-block text-xs font-semibold text-blue hover:text-navy" href={`/intelligence?${query}#metiers`}>
            Voir l’analyse complète
          </Link>
        </Panel>
        <Panel title="Compétences en tension">
          {overview.tension.length === 0 ? (
            <p className="rounded-xl bg-paper px-4 py-5 text-center text-sm text-ink/55">Aucune compétence requise renseignée.</p>
          ) : (
            <ul className="grid gap-2.5">
              {overview.tension.slice(0, 5).map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 break-words font-medium text-navy">{row.label}</span>
                  <TensionBadge level={row.level} />
                </li>
              ))}
            </ul>
          )}
          <Link className="mt-4 inline-block text-xs font-semibold text-blue hover:text-navy" href={`/intelligence?${query}#tensions`}>
            Voir l’analyse complète
          </Link>
        </Panel>
        <Panel title="Secteurs porteurs">
          {overview.sectors.length === 0 ? (
            <p className="rounded-xl bg-paper px-4 py-5 text-center text-sm text-ink/55">Aucune activité sectorielle.</p>
          ) : (
            <ul className="grid gap-2.5">
              {overview.sectors.slice(0, 5).map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 break-words font-medium text-navy">{row.label}</span>
                  <Delta value={row.delta} />
                </li>
              ))}
            </ul>
          )}
          <Link className="mt-4 inline-block text-xs font-semibold text-blue hover:text-navy" href={`/intelligence?${query}#secteurs`}>
            Voir l’analyse complète
          </Link>
        </Panel>
      </section>

      <section id="validations" aria-labelledby="queues-title" className="scroll-mt-24 grid gap-3">
        <h2 id="queues-title" className="text-xl font-bold text-navy sm:text-2xl">
          Files de validation
        </h2>
        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {extras.queues.map((queue) => (
            <li key={queue.label}>
              <Link href={queue.href} className="card flex items-center justify-between gap-3 p-3.5 transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="text-sm font-medium text-navy">{queue.label}</span>
                <span className={`chip ${queue.count > 0 ? "chip-gold" : "chip-green"}`}>{queue.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Panel title="Comptes par rôle">
          <BarList
            tone="navy"
            rows={extras.roles.rows.map((row) => ({ label: roleLabel(row.label), value: row.count }))}
            other={extras.roles.other}
            empty="Pas encore assez de comptes pour publier cette répartition."
          />
        </Panel>
        <div id="qualite" className="scroll-mt-24">
          <Panel title="Qualité des données">
            <BarList
              tone="green"
              suffix=" %"
              rows={extras.quality.map((row) => ({ label: row.label, value: row.value }))}
              empty="Pas encore assez de données."
            />
            <p className="mt-3 text-xs text-ink/50">Plus ces taux sont élevés, plus les analyses sont fiables. Valeurs masquées sous 5 profils.</p>
          </Panel>
        </div>
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-ink/70">
          <Value value={overview.insertion.hires} /> recrutement(s) confirmé(s) sur la période.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link className="btn btn-ghost btn-small" href={`/intelligence?${query}`}>
            Indicateurs détaillés
          </Link>
          <Link className="btn btn-green btn-small" href={`/intelligence/rapports${query ? `?${query}` : ""}`}>
            Rapports périodiques
          </Link>
        </div>
      </section>
    </div>
  );
}
