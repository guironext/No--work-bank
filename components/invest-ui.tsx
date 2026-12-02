import Link from "next/link";
import { formatMoney } from "@/lib/market-constants";
import {
  INTRO_STATUS_LABELS,
  INVEST_NOTICE,
  NEED_LABELS,
  PROJECT_STATUS_LABELS,
  STAGE_LABELS,
  type NeedTypeValue,
  type StageValue,
} from "@/lib/invest-constants";
import { personName } from "@/lib/invest";

export function InvestNotice({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      role="note"
      aria-label="Cadre de NOÉ INVEST"
      className={`flex gap-3 rounded-2xl border border-gold/40 bg-gold/10 text-[#5f4108] ${compact ? "p-3 text-xs leading-5" : "p-4 text-sm leading-6"}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-5 shrink-0">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </svg>
      <p>{INVEST_NOTICE}</p>
    </aside>
  );
}

export function InvestTabs({ current }: { current: "projets" | "investisseurs" | "espace" | "publier" }) {
  const tabs = [
    { id: "projets", href: "/invest", label: "Projets à financer" },
    { id: "investisseurs", href: "/invest/investisseurs", label: "Investisseurs" },
    { id: "espace", href: "/invest/mon-espace", label: "Mon espace" },
    { id: "publier", href: "/invest/publier", label: "Présenter un projet" },
  ] as const;
  return (
    <nav aria-label="Navigation NOÉ Invest" className="-mx-1 mb-6 flex gap-1.5 overflow-x-auto px-1 pb-1">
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

export function StageBadge({ stage }: { stage: StageValue }) {
  return <span className="inline-flex rounded-full bg-navy/10 px-2.5 py-1 text-[11px] font-bold text-navy">{STAGE_LABELS[stage]}</span>;
}

export function ProjectStatusBadge({ status }: { status: keyof typeof PROJECT_STATUS_LABELS }) {
  const tone = status === "ouvert" ? "bg-green/12 text-leaf" : status === "partenariat" ? "bg-blue/10 text-blue" : "bg-ink/8 text-ink/60";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{PROJECT_STATUS_LABELS[status]}</span>;
}

export function IntroBadge({ status }: { status: keyof typeof INTRO_STATUS_LABELS }) {
  const tone =
    status === "conclu"
      ? "bg-green/12 text-leaf"
      : status === "en_discussion"
        ? "bg-blue/10 text-blue"
        : status === "demandee"
          ? "bg-gold/20 text-[#82570d]"
          : "bg-ink/8 text-ink/60";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{INTRO_STATUS_LABELS[status]}</span>;
}

export type ProjectCardData = {
  id: string;
  title: string;
  summary: string;
  sector: string | null;
  city: string | null;
  stage: StageValue;
  needType: NeedTypeValue;
  needAmount: number | null;
  currency: string;
  status: keyof typeof PROJECT_STATUS_LABELS;
  owner: { firstName: string; lastName: string };
};

export function ProjectCard({ project }: { project: ProjectCardData }) {
  const need = formatMoney(project.needAmount, project.currency);
  return (
    <article className="card group relative flex min-w-0 flex-col p-4 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <StageBadge stage={project.stage} />
        <ProjectStatusBadge status={project.status} />
      </div>
      <h3 className="mt-3 break-words text-lg leading-snug font-bold text-navy">
        <Link
          href={`/invest/${project.id}`}
          className="market-card-link after:absolute after:inset-0 after:rounded-[1.25rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          {project.title}
        </Link>
      </h3>
      <p className="mt-1 text-xs font-semibold text-ink/55">Porté par {personName(project.owner)}</p>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink/70">{project.summary}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line pt-3 text-xs">
        <div>
          <dt className="text-ink/50">Partenariat recherché</dt>
          <dd className="font-bold text-navy">{NEED_LABELS[project.needType]}</dd>
        </div>
        {need ? (
          <div>
            <dt className="text-ink/50">Besoin estimé</dt>
            <dd className="font-bold text-navy">{need}</dd>
          </div>
        ) : null}
        {project.sector || project.city ? (
          <div className="col-span-2 text-ink/65">{[project.sector, project.city].filter(Boolean).join(" · ")}</div>
        ) : null}
      </dl>
    </article>
  );
}
