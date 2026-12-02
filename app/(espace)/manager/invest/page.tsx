import Link from "next/link";
import { ProjectStatusBadge, StageBadge } from "@/components/invest-ui";
import { SubmitButton } from "@/components/submit";
import { Empty, Flash } from "@/components/ui";
import { one } from "@/lib/http";
import { listForManager, personName } from "@/lib/invest";
import { toggleInvestValidation } from "@/lib/invest-actions";
import { INVESTOR_KIND_LABELS, NEED_LABELS, type InvestorKindValue, type NeedTypeValue, type StageValue } from "@/lib/invest-constants";
import { formatDate, formatMoney } from "@/lib/market-constants";

export const instant = false;
export const metadata = { title: "Invest" };

export default async function ManagerInvestPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const { projects, investors } = await listForManager();
  const pendingProjects = projects.filter((project) => !project.validatedAt).length;
  const pendingInvestors = investors.filter((investor) => !investor.validatedAt).length;

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 pb-4 sm:gap-8">
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <header className="relative isolate overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-navy via-blue to-[#0c6b30] p-5 text-white shadow-xl shadow-navy/10 sm:rounded-[1.75rem] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full border-[28px] border-white/10 sm:size-80" />
        <div className="relative min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-[#f3c56a] uppercase sm:text-xs">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f3c56a]" />
            Espace Manager · NOÉ Invest
          </p>
          <h1 className="display mt-3 text-[1.8rem] leading-tight sm:mt-4 sm:text-4xl">Invest</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75 sm:mt-3 sm:text-base">
            Validez les projets et les fiches investisseur avant leur publication. NOÉ INVEST reste un espace de présentation et de
            mise en relation : refusez tout contenu qui sollicite des fonds directement ou promet un rendement.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-white/90">
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{pendingProjects}</strong> projets à valider
            </span>
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{pendingInvestors}</strong> fiches à valider
            </span>
          </div>
        </div>
      </header>

      <section aria-labelledby="projects-title" className="grid gap-3">
        <h2 id="projects-title" className="text-xl font-bold text-navy sm:text-2xl">
          Projets ({projects.length})
        </h2>
        {projects.length === 0 ? (
          <Empty title="Aucun projet" text="Les projets présentés par les membres apparaîtront ici." />
        ) : (
          projects.map((project) => (
            <article key={project.id} className="card grid gap-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StageBadge stage={project.stage as StageValue} />
                    <ProjectStatusBadge status={project.status} />
                    <span className={`chip ${project.validatedAt ? "chip-green" : "chip-gold"}`}>
                      {project.validatedAt ? "Validé" : "À valider"}
                    </span>
                  </div>
                  <Link className="mt-2 block font-bold break-words text-navy hover:text-blue" href={`/invest/${project.id}`}>
                    {project.title}
                  </Link>
                  <p className="text-xs text-ink/55">
                    {personName(project.owner)} · {formatDate(project.createdAt)} · {NEED_LABELS[project.needType as NeedTypeValue]}
                    {project.needAmount ? ` · ${formatMoney(project.needAmount, project.currency)}` : ""}
                  </p>
                </div>
                <form action={toggleInvestValidation}>
                  <input type="hidden" name="kind" value="project" />
                  <input type="hidden" name="id" value={project.id} />
                  <SubmitButton variant={project.validatedAt ? "btn btn-ghost btn-small" : "btn btn-green btn-small"}>
                    {project.validatedAt ? "Retirer" : "Valider"}
                  </SubmitButton>
                </form>
              </div>
              <p className="line-clamp-3 text-sm leading-6 text-ink/70">{project.summary}</p>
            </article>
          ))
        )}
      </section>

      <section aria-labelledby="investors-title" className="grid gap-3">
        <h2 id="investors-title" className="text-xl font-bold text-navy sm:text-2xl">
          Fiches investisseur ({investors.length})
        </h2>
        {investors.length === 0 ? (
          <Empty title="Aucune fiche" text="Les fiches créées par les investisseurs apparaîtront ici." />
        ) : (
          investors.map((investor) => (
            <article key={investor.id} className="card grid gap-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip">{INVESTOR_KIND_LABELS[investor.kind as InvestorKindValue]}</span>
                    <span className={`chip ${investor.validatedAt ? "chip-green" : "chip-gold"}`}>
                      {investor.validatedAt ? "Validée" : "À valider"}
                    </span>
                  </div>
                  <p className="mt-2 font-bold break-words text-navy">{investor.name}</p>
                  <p className="text-xs text-ink/55">
                    {personName(investor.member)} · {formatDate(investor.createdAt)}
                    {investor.sectors ? ` · ${investor.sectors}` : ""}
                  </p>
                </div>
                <form action={toggleInvestValidation}>
                  <input type="hidden" name="kind" value="investor" />
                  <input type="hidden" name="id" value={investor.id} />
                  <SubmitButton variant={investor.validatedAt ? "btn btn-ghost btn-small" : "btn btn-green btn-small"}>
                    {investor.validatedAt ? "Retirer" : "Valider"}
                  </SubmitButton>
                </form>
              </div>
              <p className="line-clamp-3 text-sm leading-6 text-ink/70">{investor.description}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
