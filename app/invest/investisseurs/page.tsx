import Link from "next/link";
import { InvestNotice, InvestTabs } from "@/components/invest-ui";
import { MarketHero } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Empty, Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { listMyProjects, listPublicInvestors } from "@/lib/invest";
import { inviteInvestor } from "@/lib/invest-actions";
import { canPresentProject, INVESTOR_KIND_LABELS, INVESTOR_KINDS, type InvestorKindValue } from "@/lib/invest-constants";
import { formatMoney } from "@/lib/market-constants";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Investisseurs potentiels" };

export default async function InvestorsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const q = one(sp.q);
  const kind = one(sp.type);
  const sector = one(sp.secteur);
  const member = await getMember();
  const [investors, myProjects] = await Promise.all([
    listPublicInvestors({ q, kind, sector }),
    member && canPresentProject(member) ? listMyProjects(member.id) : Promise.resolve([]),
  ]);
  const invitable = myProjects.filter((project) => project.validatedAt && project.status === "ouvert");

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        kicker="NOÉ INVEST"
        title="Identifiez des investisseurs potentiels"
        text="Consultez les profils validés par nos managers : secteurs suivis, stades et fourchettes de montants. La prise de contact passe par une demande de mise en relation."
      />
      <InvestTabs current="investisseurs" />
      <div className="mb-6">
        <InvestNotice compact />
      </div>

      <form action="/invest/investisseurs" className="card mb-6 grid gap-3 p-4 md:grid-cols-4" role="search">
        <label className="field md:col-span-2">
          <span>Mot-clé</span>
          <input name="q" defaultValue={q} placeholder="agro-industrie, numérique…" />
        </label>
        <label className="field">
          <span>Profil</span>
          <select name="type" defaultValue={kind}>
            <option value="">Tous</option>
            {INVESTOR_KINDS.map((item) => (
              <option key={item} value={item}>
                {INVESTOR_KIND_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Secteur suivi</span>
          <select name="secteur" defaultValue={sector}>
            <option value="">Tous</option>
            {SECTORS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-4">
          <button className="btn" type="submit">
            Rechercher
          </button>
          <Link className="btn btn-ghost" href="/invest/investisseurs">
            Réinitialiser
          </Link>
          <Link className="btn btn-green md:ml-auto" href="/invest/mon-espace#fiche">
            Je suis investisseur
          </Link>
        </div>
      </form>

      {investors.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {investors.map((investor) => {
            const min = formatMoney(investor.ticketMin, investor.currency);
            const max = formatMoney(investor.ticketMax, investor.currency);
            return (
              <article key={investor.id} className="card flex min-w-0 flex-col p-4 sm:p-5">
                <span className="chip w-fit">{INVESTOR_KIND_LABELS[investor.kind as InvestorKindValue]}</span>
                <h3 className="mt-3 break-words text-lg font-bold text-navy">{investor.name}</h3>
                {investor.city ? <p className="text-xs font-semibold text-ink/55">{investor.city}</p> : null}
                <p className="mt-2 line-clamp-4 text-sm leading-6 text-ink/70">{investor.description}</p>
                <dl className="mt-3 grid gap-2 border-t border-line pt-3 text-xs">
                  {investor.sectors ? (
                    <div>
                      <dt className="text-ink/50">Secteurs suivis</dt>
                      <dd className="font-bold text-navy">{investor.sectors}</dd>
                    </div>
                  ) : null}
                  {investor.stages ? (
                    <div>
                      <dt className="text-ink/50">Stades</dt>
                      <dd className="font-bold text-navy">{investor.stages}</dd>
                    </div>
                  ) : null}
                  {min || max ? (
                    <div>
                      <dt className="text-ink/50">Montants envisagés</dt>
                      <dd className="font-bold text-navy">{[min, max].filter(Boolean).join(" – ")}</dd>
                    </div>
                  ) : null}
                </dl>
                {invitable.length > 0 && investor.memberId !== member?.id ? (
                  <details className="mt-4 rounded-xl bg-paper p-3 text-sm">
                    <summary className="cursor-pointer font-semibold text-blue">Demander une mise en relation</summary>
                    <form action={inviteInvestor} className="mt-3 grid gap-3">
                      <input type="hidden" name="investorId" value={investor.memberId} />
                      <label className="field">
                        <span>Projet</span>
                        <select name="projectId" required>
                          {invitable.map((project) => (
                            <option key={project.id} value={project.id}>
                              {project.title}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>Message</span>
                        <textarea name="message" required minLength={20} maxLength={2000} rows={3} placeholder="Présentez brièvement votre projet." />
                      </label>
                      <SubmitButton variant="btn btn-small w-fit">Envoyer</SubmitButton>
                    </form>
                  </details>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <Empty
          title="Aucun investisseur ne correspond à ces critères"
          text="Les fiches apparaissent ici après validation par nos managers."
        />
      )}
      {member && canPresentProject(member) && invitable.length === 0 ? (
        <p className="mt-4 text-sm text-ink/65">
          Pour contacter un investisseur, <Link className="font-semibold text-blue underline" href="/invest/publier">présentez d’abord un projet</Link> et attendez sa validation.
        </p>
      ) : null}
    </PublicFrame>
  );
}
