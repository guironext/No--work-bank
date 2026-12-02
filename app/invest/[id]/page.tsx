import Link from "next/link";
import { notFound } from "next/navigation";
import { InvestGate, investGateReason } from "@/components/invest-gate";
import { InvestNotice, IntroBadge, ProjectStatusBadge, StageBadge } from "@/components/invest-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Flash } from "@/components/ui";
import { one } from "@/lib/http";
import { getIntroFor, getProject, listIntrosForProject, personName } from "@/lib/invest";
import { requestIntro } from "@/lib/invest-actions";
import { grantsDossierAccess, NEED_LABELS, type NeedTypeValue, type StageValue } from "@/lib/invest-constants";
import { formatDate, formatMoney } from "@/lib/market-constants";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Projet à financer" };

export default async function InvestProjectPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([props.params, props.searchParams]);
  const [project, member] = await Promise.all([getProject(id), getMember()]);
  const isManager = member?.role === "manager" && member.approvalStatus === "approved";
  const isOwner = !!member && !!project && member.id === project.ownerId;
  if (!project || (!project.validatedAt && !isOwner && !isManager)) notFound();

  const [myIntro, intros] = await Promise.all([
    member && !isOwner ? getIntroFor(project.id, member.id) : Promise.resolve(null),
    isOwner ? listIntrosForProject(project.id) : Promise.resolve([]),
  ]);
  const showDossier = isOwner || isManager || (myIntro ? grantsDossierAccess(myIntro.status) : false);
  const need = formatMoney(project.needAmount, project.currency);
  const path = `/invest/${project.id}`;
  const reason = investGateReason(member, "investor");

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <Link
        href="/invest"
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-blue transition hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
          <path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Tous les projets
      </Link>

      <header className="relative mt-3 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-blue to-leaf px-5 py-7 text-white shadow-xl shadow-navy/15 sm:px-8 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full border-[28px] border-white/10" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <StageBadge stage={project.stage as StageValue} />
            <ProjectStatusBadge status={project.status} />
            {!project.validatedAt ? <span className="rounded-full bg-gold/90 px-2.5 py-1 text-[11px] font-bold text-[#241804]">En attente de validation</span> : null}
          </div>
          <h1 className="display mt-4 max-w-3xl break-words text-3xl leading-tight sm:text-5xl">{project.title}</h1>
          <p className="mt-4 text-sm font-semibold text-white/85 sm:text-base">Porté par {personName(project.owner)}</p>
        </div>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid min-w-0 content-start gap-5">
          <article className="card p-5 sm:p-7">
            <h2 className="text-lg font-bold text-navy">Présentation du projet</h2>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-ink/75">{project.summary}</p>

            <section className="mt-6 border-t border-line pt-5" aria-labelledby="dossier-title">
              <h2 id="dossier-title" className="text-lg font-bold text-navy">
                Dossier complet
              </h2>
              {showDossier ? (
                <>
                  {project.dossier ? (
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-ink/75">{project.dossier}</p>
                  ) : (
                    <p className="mt-3 text-sm text-ink/60">Aucun détail complémentaire n’a été renseigné.</p>
                  )}
                  {project.dossierUrl ? (
                    <a className="btn btn-ghost mt-4 w-fit" href={project.dossierUrl} target="_blank" rel="noopener noreferrer">
                      Consulter le dossier
                    </a>
                  ) : null}
                </>
              ) : (
                <p className="mt-3 rounded-xl bg-paper px-4 py-3 text-sm leading-6 text-ink/70">
                  Le dossier complet est confidentiel. Il devient consultable lorsque le porteur du projet accepte votre
                  demande de mise en relation.
                </p>
              )}
            </section>
          </article>

          {isOwner ? (
            <section aria-labelledby="intros-title" className="grid gap-3">
              <h2 id="intros-title" className="text-lg font-bold text-navy">
                Demandes de mise en relation ({intros.length})
              </h2>
              {intros.length === 0 ? (
                <div className="card px-5 py-8 text-center text-sm text-ink/65">
                  Aucune demande pour le moment.{" "}
                  <Link className="font-semibold text-blue underline" href="/invest/investisseurs">
                    Identifier des investisseurs
                  </Link>
                </div>
              ) : (
                intros.map((intro) => (
                  <article key={intro.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="font-bold break-words text-navy">
                        {intro.investor.investorProfile?.name ?? personName(intro.investor)}
                      </p>
                      <p className="line-clamp-2 text-sm text-ink/65">{intro.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <IntroBadge status={intro.status} />
                      <Link className="btn btn-ghost btn-small" href={`/invest/echanges/${intro.id}`}>
                        Ouvrir
                      </Link>
                    </div>
                  </article>
                ))
              )}
            </section>
          ) : myIntro ? (
            <section className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <h2 className="text-lg font-bold text-navy">Votre mise en relation</h2>
                <p className="mt-1 text-sm text-ink/65">Suivez les échanges et les rencontres dans l’espace dédié.</p>
              </div>
              <div className="flex items-center gap-2">
                <IntroBadge status={myIntro.status} />
                <Link className="btn btn-small" href={`/invest/echanges/${myIntro.id}`}>
                  Ouvrir l’échange
                </Link>
              </div>
            </section>
          ) : project.status === "ouvert" ? (
            <section aria-labelledby="request-title" className="grid gap-3">
              <h2 id="request-title" className="text-lg font-bold text-navy">
                Demander une mise en relation
              </h2>
              {reason ? (
                <InvestGate reason={reason} need="investor" next={path} />
              ) : (
                <form action={requestIntro} className="card grid gap-4 p-5 sm:p-6">
                  <input type="hidden" name="projectId" value={project.id} />
                  <label className="field">
                    <span>Votre message au porteur du projet</span>
                    <textarea name="message" required minLength={20} maxLength={2000} placeholder="Présentez votre démarche et ce qui vous intéresse dans ce projet." />
                  </label>
                  <SubmitButton variant="btn btn-green w-fit">Envoyer la demande</SubmitButton>
                </form>
              )}
            </section>
          ) : null}

          <InvestNotice compact />
        </div>

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <h2 className="text-xs font-semibold text-ink/50">Informations clés</h2>
          <dl className="mt-3 grid gap-3 text-sm">
            <Info label="Partenariat recherché" value={NEED_LABELS[project.needType as NeedTypeValue]} />
            {need ? <Info label="Besoin estimé" value={need} /> : null}
            {project.sector ? <Info label="Secteur" value={project.sector} /> : null}
            {project.city ? <Info label="Lieu" value={project.city} /> : null}
            <Info label="Mises en relation" value={String(project._count.intros)} />
            <Info label="Présenté le" value={formatDate(project.createdAt) ?? ""} />
          </dl>
        </aside>
      </div>
    </PublicFrame>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink/50">{label}</dt>
      <dd className="font-bold break-words text-navy">{value}</dd>
    </div>
  );
}
