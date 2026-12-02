import Link from "next/link";
import { Delta, IntelTabs, PrivacyNotice, Value } from "@/components/intelligence-ui";
import { MarketHero } from "@/components/market-ui";
import { PrintButton } from "@/components/print-button";
import { PublicFrame } from "@/components/public-frame";
import { SECTORS } from "@/lib/constants";
import { REPORT_FIELDS, buildReport, parseReportParams, type Indicators } from "@/lib/intelligence";
import { REPORT_PERIODS, change, formatInt } from "@/lib/intelligence-constants";

export const instant = false;
export const metadata = { title: "Rapports périodiques · NOÉ Intelligence" };

const formatDateTime = (date: Date) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Abidjan" }).format(date);

function IndicatorCells({ row }: { row: Indicators }) {
  return (
    <>
      {REPORT_FIELDS.map(([key]) => (
        <td key={key} className="px-3 py-2.5 text-right tabular-nums">
          <Value value={row[key]} />
        </td>
      ))}
    </>
  );
}

export default async function ReportsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseReportParams(await props.searchParams);
  const report = await buildReport(params);
  const thisYear = new Date().getUTCFullYear();
  const years = Array.from({ length: thisYear - 2024 + 2 }, (_, index) => thisYear + 1 - index);
  const csv = new URLSearchParams({
    annee: String(params.year),
    periode: report.period.key,
    ...(params.country ? { pays: params.country } : {}),
    ...(params.sector ? { secteur: params.sector } : {}),
    ...(params.demo ? { demo: "1" } : {}),
  }).toString();
  return (
    <PublicFrame>
      <div className="no-print">
        <MarketHero
          kicker="NOÉ INTELLIGENCE"
          title="Rapports périodiques"
          text="Un rapport par pays et par secteur, sur le mois, le trimestre ou l’année, comparé à la période précédente."
        />
        <IntelTabs current="rapports" />
        <div className="mb-6">
          <PrivacyNotice />
        </div>
        <form action="/intelligence/rapports" className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6" role="search">
          <label className="field">
            <span>Année</span>
            <select name="annee" defaultValue={String(params.year)}>
              {years.map((year) => (
                <option key={year}>{year}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Période</span>
            <select name="periode" defaultValue={report.period.key}>
              {REPORT_PERIODS.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Pays</span>
            <select name="pays" defaultValue={params.country}>
              <option value="">Tous les pays</option>
              {report.countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Secteur</span>
            <select name="secteur" defaultValue={params.sector}>
              <option value="">Tous les secteurs</option>
              {SECTORS.map((sector) => (
                <option key={sector}>{sector}</option>
              ))}
            </select>
          </label>
          <label className="flex items-end gap-2 pb-2.5 text-sm text-ink/75">
            <input type="checkbox" name="demo" value="1" defaultChecked={params.demo} className="size-4 accent-[var(--color-green)]" />
            Données de démonstration
          </label>
          <div className="flex items-end">
            <button className="btn" type="submit">
              Générer
            </button>
          </div>
        </form>
      </div>

      <article aria-labelledby="report-title" className="grid gap-6">
        <header className="card p-5 sm:p-6">
          <p className="text-xs font-bold tracking-[0.18em] text-green uppercase">NOÉ INTELLIGENCE · Rapport</p>
          <h1 id="report-title" className="display mt-1 text-2xl text-navy sm:text-3xl">
            {report.period.label} · {report.countryName}
            {report.sector ? ` · ${report.sector}` : ""}
          </h1>
          <p className="mt-1 text-xs text-ink/55">
            Comparé à {report.period.prevLabel} · généré le {formatDateTime(report.generatedAt)} · données agrégées et anonymisées (groupes de moins de 5
            personnes masqués)
          </p>
          <div className="no-print mt-4 flex flex-wrap gap-2">
            <PrintButton label="Imprimer / PDF" />
            <Link className="btn btn-ghost" href={`/intelligence/rapports/export?${csv}`}>
              Exporter en CSV
            </Link>
          </div>
        </header>

        <section aria-labelledby="synthese-title">
          <h2 id="synthese-title" className="mb-3 text-lg font-bold text-navy">
            Synthèse
          </h2>
          <div className="card overflow-x-auto p-0">
            <table className="w-full min-w-[30rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink/55">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Indicateur
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">
                    {report.period.label}
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">
                    {report.period.prevLabel}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Variation
                  </th>
                </tr>
              </thead>
              <tbody>
                {REPORT_FIELDS.map(([key, label]) => {
                  const now = report.current[key];
                  const before = report.previous[key];
                  return (
                    <tr key={key} className="border-b border-line/70 last:border-0">
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-navy">
                        {label}
                      </th>
                      <td className="px-3 py-2.5 text-right font-bold text-navy tabular-nums">
                        <Value value={now} />
                      </td>
                      <td className="px-3 py-2.5 text-right text-ink/65 tabular-nums">
                        <Value value={before} />
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Delta value={now !== null && before !== null ? change(now, before) : null} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="metiers-title" className="card p-4 sm:p-5">
            <h2 id="metiers-title" className="mb-3 text-lg font-bold text-navy">
              Métiers les plus recherchés
            </h2>
            {report.topJobs.length === 0 ? (
              <p className="text-sm text-ink/55">Aucune offre sur cette période.</p>
            ) : (
              <ol className="grid gap-2 text-sm">
                {report.topJobs.map((row, index) => (
                  <li key={row.label} className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 break-words text-navy">
                      {index + 1}. {row.label}
                    </span>
                    <span className="shrink-0 text-xs text-ink/60">
                      {formatInt(row.openings)} poste{row.openings > 1 ? "s" : ""}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <section aria-labelledby="tension-title" className="card p-4 sm:p-5">
            <h2 id="tension-title" className="mb-3 text-lg font-bold text-navy">
              Compétences en tension
            </h2>
            {report.tension.length === 0 ? (
              <p className="text-sm text-ink/55">Aucune compétence requise renseignée sur cette période.</p>
            ) : (
              <ul className="grid gap-2 text-sm">
                {report.tension.map((row) => (
                  <li key={row.label} className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 break-words text-navy">{row.label}</span>
                    <span className="shrink-0 text-xs text-ink/60">
                      {row.offers} offre{row.offers > 1 ? "s" : ""} · <Value value={row.profiles} /> profils
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section aria-labelledby="pays-title">
          <h2 id="pays-title" className="mb-3 text-lg font-bold text-navy">
            Par pays
          </h2>
          <BreakdownTable
            firstColumn="Pays"
            rows={report.byCountry.map((row) => ({ label: row.name, data: row }))}
            empty="Aucune activité par pays sur cette période."
          />
        </section>

        <section aria-labelledby="secteur-title">
          <h2 id="secteur-title" className="mb-3 text-lg font-bold text-navy">
            Par secteur {params.country ? `· ${report.countryName}` : ""}
          </h2>
          <BreakdownTable
            firstColumn="Secteur"
            rows={report.bySector.map((row) => ({ label: row.label, data: row }))}
            empty="Aucune activité par secteur sur cette période."
          />
        </section>
      </article>
    </PublicFrame>
  );
}

function BreakdownTable({
  firstColumn,
  rows,
  empty,
}: {
  firstColumn: string;
  rows: Array<{ label: string; data: Indicators }>;
  empty: string;
}) {
  if (rows.length === 0) {
    return <p className="card px-5 py-6 text-center text-sm text-ink/55">{empty}</p>;
  }
  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full min-w-[44rem] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink/55">
            <th scope="col" className="px-4 py-3 font-semibold">
              {firstColumn}
            </th>
            {REPORT_FIELDS.map(([key, label]) => (
              <th key={key} scope="col" className="px-3 py-3 text-right font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line/70 last:border-0">
              <th scope="row" className="px-4 py-2.5 text-left font-semibold text-navy">
                {row.label}
              </th>
              <IndicatorCells row={row.data} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
