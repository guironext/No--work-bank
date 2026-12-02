import Link from "next/link";
import { SECTORS } from "@/lib/constants";
import type { Filters, GeoRow, Kpi } from "@/lib/intelligence";
import {
  MIN_GROUP,
  PRIVACY_NOTICE,
  RANGE_LABELS,
  RANGES,
  TENSION_LABELS,
  formatInt,
  type TensionLevel,
} from "@/lib/intelligence-constants";

export function PrivacyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      role="note"
      aria-label="Confidentialité des données"
      className={`flex gap-3 rounded-2xl border border-blue/25 bg-blue/[0.06] text-navy/85 ${compact ? "p-3 text-xs leading-5" : "p-4 text-sm leading-6"}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-5 shrink-0 text-blue">
        <path d="M12 3 5 6v5c0 4.4 2.9 8.2 7 10 4.1-1.8 7-5.6 7-10V6z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
      <p>{PRIVACY_NOTICE}</p>
    </aside>
  );
}

export function IntelTabs({ current }: { current: "indicateurs" | "rapports" }) {
  const tabs = [
    { id: "indicateurs", href: "/intelligence", label: "Indicateurs" },
    { id: "rapports", href: "/intelligence/rapports", label: "Rapports périodiques" },
  ] as const;
  return (
    <nav aria-label="Navigation NOÉ Intelligence" className="-mx-1 mb-6 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === current ? "page" : undefined}
          className={`market-tab ${tab.id === current ? "market-tab-on" : ""}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

export function FilterBar({
  action,
  filters,
  countries,
}: {
  action: string;
  filters: Filters;
  countries: Array<{ code: string; name: string }>;
}) {
  return (
    <form action={action} className="card no-print mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5" role="search">
      <label className="field">
        <span>Pays</span>
        <select name="pays" defaultValue={filters.country}>
          <option value="">Tous les pays</option>
          {countries.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Secteur</span>
        <select name="secteur" defaultValue={filters.sector}>
          <option value="">Tous les secteurs</option>
          {SECTORS.map((sector) => (
            <option key={sector}>{sector}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Période</span>
        <select name="periode" defaultValue={filters.range}>
          {RANGES.map((range) => (
            <option key={range} value={range}>
              {RANGE_LABELS[range]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-end gap-2 pb-2.5 text-sm text-ink/75">
        <input type="checkbox" name="demo" value="1" defaultChecked={filters.demo} className="size-4 accent-[var(--color-green)]" />
        Inclure les données de démonstration
      </label>
      <div className="flex items-end gap-2">
        <button className="btn" type="submit">
          Appliquer
        </button>
        <Link className="btn btn-ghost" href={action}>
          Réinitialiser
        </Link>
      </div>
    </form>
  );
}

export function Delta({ value, inverse = false }: { value: number | null; inverse?: boolean }) {
  if (value === null) return <span className="text-xs text-ink/40">—</span>;
  const up = value > 0;
  const flat = value === 0;
  const good = inverse ? !up : up;
  const tone = flat ? "bg-ink/8 text-ink/60" : good ? "bg-green/12 text-leaf" : "bg-red-50 text-red-700";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${tone}`}>
      <span aria-hidden="true">{flat ? "■" : up ? "▲" : "▼"}</span>
      {up ? "+" : ""}
      {value} %
      <span className="sr-only">{flat ? "stable" : up ? "en hausse" : "en baisse"}</span>
    </span>
  );
}

export function Masked({ children }: { children: React.ReactNode }) {
  return (
    <span title={`Effectif inférieur à ${MIN_GROUP} : masqué pour protéger l’anonymat`} className="text-ink/45">
      {children}
    </span>
  );
}

export function Value({ value, suffix = "" }: { value: number | null; suffix?: string }) {
  if (value === null) return <Masked>{`< ${MIN_GROUP}`}</Masked>;
  return (
    <>
      {formatInt(value)}
      {suffix}
    </>
  );
}

export function KpiCard({ kpi, showDelta = true }: { kpi: Kpi; showDelta?: boolean }) {
  return (
    <div className="card flex min-w-0 flex-col gap-1 p-4">
      <p className="text-xs font-semibold text-ink/60">{kpi.label}</p>
      <p className="display text-3xl leading-none text-navy">
        <Value value={kpi.value} />
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {showDelta ? <Delta value={kpi.delta} /> : null}
        <span className="text-[11px] text-ink/45">{kpi.hint}</span>
      </div>
    </div>
  );
}

export function Section({
  id,
  index,
  title,
  text,
  badge,
  children,
}: {
  id: string;
  index?: number;
  title: string;
  text: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-start gap-3">
        {index ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy text-sm font-bold text-white">{String(index).padStart(2, "0")}</span>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={`${id}-title`} className="text-xl font-bold text-navy sm:text-2xl">
              {title}
            </h2>
            {badge ? <span className="chip chip-green">{badge}</span> : null}
          </div>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-ink/65">{text}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export type BarRow = { label: string; value: number | null; note?: React.ReactNode };

export function BarList({
  rows,
  tone = "blue",
  suffix = "",
  empty = "Pas encore assez de données pour cet indicateur.",
  other,
}: {
  rows: BarRow[];
  tone?: "blue" | "green" | "gold" | "navy";
  suffix?: string;
  empty?: string;
  other?: number;
}) {
  const visible = rows.filter((row) => row.value !== null);
  if (visible.length === 0 && !other) {
    return <p className="rounded-xl bg-paper px-4 py-5 text-center text-sm text-ink/55">{empty}</p>;
  }
  const max = Math.max(1, ...visible.map((row) => row.value as number), other ?? 0);
  const bar = { blue: "bg-blue", green: "bg-green", gold: "bg-gold", navy: "bg-navy" }[tone];
  const all: BarRow[] = other ? [...rows, { label: "Autres (petits groupes)", value: other }] : rows;
  return (
    <ol className="grid gap-2.5">
      {all.map((row, index) => (
        <li key={`${row.label}-${index}`} className="grid gap-1">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className={`min-w-0 break-words font-medium ${row.label.startsWith("Autres") ? "text-ink/55" : "text-navy"}`}>{row.label}</span>
            <span className="shrink-0 font-bold text-navy tabular-nums">
              <Value value={row.value} suffix={suffix} />
            </span>
          </div>
          <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-navy/8">
            <div
              className={`h-full rounded-full ${row.label.startsWith("Autres") ? "bg-ink/25" : bar}`}
              style={{ width: `${row.value === null ? 0 : Math.max(3, Math.round((row.value / max) * 100))}%` }}
            />
          </div>
          {row.note ? <p className="text-xs text-ink/55">{row.note}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function Panel({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card min-w-0 p-4 sm:p-5 ${className}`}>
      <h3 className="mb-3 text-sm font-bold tracking-wide text-navy/80 uppercase">{title}</h3>
      {children}
    </div>
  );
}

export function TensionBadge({ level }: { level: TensionLevel }) {
  const tone = level === "forte" ? "bg-red-50 text-red-700" : level === "moyenne" ? "bg-gold/20 text-[#82570d]" : "bg-green/12 text-leaf";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{TENSION_LABELS[level]}</span>;
}

export function MonthChart({ months }: { months: Array<{ label: string; offers: number; applications: number | null }> }) {
  const max = Math.max(1, ...months.flatMap((month) => [month.offers, month.applications ?? 0]));
  return (
    <figure>
      <div className="flex h-36 items-end gap-2 sm:gap-3" role="img" aria-label="Offres publiées et candidatures par mois">
        {months.map((month) => (
          <div key={month.label} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1">
            <div className="flex flex-1 items-end justify-center gap-1">
              <div className="flex h-full w-1/2 max-w-6 flex-col items-center justify-end gap-0.5">
                {month.offers > 0 ? <span className="text-[10px] font-bold text-blue tabular-nums">{month.offers}</span> : null}
                <div className="w-full rounded-t bg-blue" style={{ height: `${Math.max(2, (month.offers / max) * 82)}%` }} title={`${month.offers} offres`} />
              </div>
              <div className="flex h-full w-1/2 max-w-6 flex-col items-center justify-end gap-0.5">
                {month.applications !== null && month.applications > 0 ? (
                  <span className="text-[10px] font-bold text-[#82570d] tabular-nums">{month.applications}</span>
                ) : null}
                <div
                  className={`w-full rounded-t ${month.applications === null ? "bg-ink/10" : "bg-gold"}`}
                  style={{ height: `${month.applications === null ? 2 : Math.max(2, (month.applications / max) * 82)}%` }}
                  title={month.applications === null ? `Moins de ${MIN_GROUP} candidatures : masqué` : `${month.applications} candidatures`}
                />
              </div>
            </div>
            <span className="truncate text-center text-[11px] text-ink/55">{month.label}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-4 text-xs text-ink/60">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-blue" />
          Offres publiées
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-gold" />
          Candidatures (masquées sous {MIN_GROUP})
        </span>
      </figcaption>
    </figure>
  );
}

const GEO_COLUMNS: Array<[keyof Omit<GeoRow, "label" | "total">, string]> = [
  ["jobs", "Emplois"],
  ["markets", "Marchés"],
  ["projects", "Projets"],
  ["opportunities", "Opportunités"],
  ["trainings", "Formations"],
];

export function GeoTable({ rows, max }: { rows: GeoRow[]; max: number }) {
  if (rows.length === 0) {
    return <p className="rounded-xl bg-paper px-4 py-5 text-center text-sm text-ink/55">Aucune opportunité localisée pour le moment.</p>;
  }
  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full min-w-[34rem] border-collapse text-sm">
        <caption className="sr-only">Opportunités économiques par ville</caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink/55">
            <th scope="col" className="px-4 py-3 font-semibold">
              Ville
            </th>
            {GEO_COLUMNS.map(([, label]) => (
              <th key={label} scope="col" className="px-2 py-3 text-center font-semibold">
                {label}
              </th>
            ))}
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line/70 last:border-0">
              <th scope="row" className="px-4 py-2.5 text-left font-semibold text-navy">
                {row.label}
              </th>
              {GEO_COLUMNS.map(([key]) => {
                const value = row[key];
                return (
                  <td key={key} className="px-1.5 py-1.5 text-center">
                    <span
                      className="inline-grid h-8 min-w-10 place-items-center rounded-lg px-2 text-xs font-bold text-navy tabular-nums"
                      style={{ background: value === 0 ? "transparent" : `rgb(20 138 60 / ${Math.round(12 + (value / max) * 55)}%)` }}
                    >
                      {value === 0 ? <span className="text-ink/25">·</span> : value}
                    </span>
                  </td>
                );
              })}
              <td className="px-4 py-2.5 text-right font-bold text-navy tabular-nums">{row.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
