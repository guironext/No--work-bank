import Link from "next/link";
import { InvestGate, investGateReason } from "@/components/invest-gate";
import { InvestNotice, InvestTabs, IntroBadge, ProjectStatusBadge, StageBadge } from "@/components/invest-ui";
import { MarketHero } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { getMyInvestorProfile, listMyIntros, listMyProjects, personName } from "@/lib/invest";
import { closeProject, removeInvestor, saveInvestor } from "@/lib/invest-actions";
import {
  canBeInvestor,
  canPresentProject,
  INVESTOR_KIND_LABELS,
  INVESTOR_KINDS,
  type StageValue,
} from "@/lib/invest-constants";
import { formatDate } from "@/lib/market-constants";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Mon espace NOÉ Invest" };

const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function InvestSpacePage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const member = await getMember();
  const reason = investGateReason(member, "any");

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        kicker="NOÉ INVEST"
        title="Mon espace NOÉ Invest"
        text="Suivez vos projets, vos demandes de mise en relation, vos rencontres et vos partenariats conclus."
      />
      <InvestTabs current="espace" />
      {reason || !member ? (
        <InvestGate reason={reason ?? "anon"} need="any" next="/invest/mon-espace" />
      ) : (
        <Content member={member} />
      )}
    </PublicFrame>
  );
}

async function Content({ member }: { member: { id: string; role: string; approvalStatus: string } }) {
  const owner = canPresentProject(member);
  const investor = canBeInvestor(member);
  const [projects, intros, profile] = await Promise.all([
    owner ? listMyProjects(member.id) : Promise.resolve([]),
    listMyIntros(member.id),
    investor ? getMyInvestorProfile(member.id) : Promise.resolve(null),
  ]);
  const active = intros.filter((intro) => intro.status === "demandee" || intro.status === "en_discussion");
  const concluded = intros.filter((intro) => intro.status === "conclu");
  const upcoming = intros.flatMap((intro) => intro.meetings.map((meeting) => ({ meeting, intro })));

  return (
    <div className="grid gap-8">
      <InvestNotice compact />

      {owner ? (
        <Section
          id="projets"
          kicker="Porteur de projet"
          title="Mes projets"
          action={
            <Link className="btn btn-green btn-small" href="/invest/publier">
              Présenter un projet
            </Link>
          }
        >
          {projects.length === 0 ? (
            <Placeholder text="Vous n’avez encore présenté aucun projet." />
          ) : (
            projects.map((project) => (
              <article key={project.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StageBadge stage={project.stage as StageValue} />
                    <ProjectStatusBadge status={project.status} />
                    <span className={`chip ${project.validatedAt ? "chip-green" : "chip-gold"}`}>
                      {project.validatedAt ? "Validé" : "En attente de validation"}
                    </span>
                  </div>
                  <Link className="mt-2 block font-bold break-words text-navy hover:text-blue" href={`/invest/${project.id}`}>
                    {project.title}
                  </Link>
                  <p className="text-xs text-ink/55">
                    {project._count.intros} {project._count.intros === 1 ? "mise en relation" : "mises en relation"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link className="btn btn-ghost btn-small" href={`/invest/${project.id}`}>
                    Ouvrir
                  </Link>
                  {project.status === "ouvert" ? (
                    <form action={closeProject}>
                      <input type="hidden" name="projectId" value={project.id} />
                      <SubmitButton variant="btn btn-ghost btn-small">Clore</SubmitButton>
                    </form>
                  ) : null}
                </div>
              </article>
            ))
          )}
        </Section>
      ) : null}

      <Section id="discussions" kicker="Suivi" title="Mises en relation et discussions">
        {active.length === 0 ? (
          <Placeholder text="Aucune mise en relation en cours.">
            <Link className="btn btn-small mt-3" href={investor ? "/invest" : "/invest/investisseurs"}>
              {investor ? "Parcourir les projets" : "Identifier des investisseurs"}
            </Link>
          </Placeholder>
        ) : (
          active.map((intro) => <IntroRow key={intro.id} intro={intro} memberId={member.id} />)
        )}
      </Section>

      <Section id="rencontres" kicker="Agenda" title="Rencontres à venir">
        {upcoming.length === 0 ? (
          <Placeholder text="Aucune rencontre planifiée. Proposez-en une depuis un échange en cours." />
        ) : (
          upcoming.map(({ meeting, intro }) => (
            <article key={meeting.id} className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <p className="font-bold text-navy">{dateTime.format(meeting.scheduledAt)} (Abidjan)</p>
                <p className="text-ink/65">{intro.project.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="chip">{meeting.status === "confirmee" ? "Confirmée" : "À confirmer"}</span>
                <Link className="btn btn-ghost btn-small" href={`/invest/echanges/${intro.id}`}>
                  Ouvrir
                </Link>
              </div>
            </article>
          ))
        )}
      </Section>

      <Section id="partenariats" kicker="Résultats" title="Partenariats conclus">
        {concluded.length === 0 ? (
          <Placeholder text="Les partenariats que vous enregistrez apparaîtront ici." />
        ) : (
          concluded.map((intro) => (
            <article key={intro.id} className="card grid gap-2 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold break-words text-navy">{intro.project.title}</p>
                <span className="chip chip-green">{intro.concludedAt ? formatDate(intro.concludedAt) : "Conclu"}</span>
              </div>
              <p className="text-ink/65">
                {intro.project.ownerId === member.id
                  ? (intro.investor.investorProfile?.name ?? personName(intro.investor))
                  : personName(intro.project.owner)}
              </p>
              {intro.outcome ? <p className="whitespace-pre-wrap text-ink/75">{intro.outcome}</p> : null}
              <Link className="font-semibold text-blue underline" href={`/invest/echanges/${intro.id}`}>
                Voir l’échange
              </Link>
            </article>
          ))
        )}
      </Section>

      {investor ? (
        <Section id="fiche" kicker="Visibilité" title="Ma fiche investisseur">
          <form action={saveInvestor} className="card grid gap-4 p-5">
            <p className="text-sm leading-6 text-ink/70">
              Cette fiche présente votre démarche aux porteurs de projet. Elle devient publique après validation par nos managers.
              {profile ? (
                <span className={`chip ml-2 ${profile.validatedAt ? "chip-green" : "chip-gold"}`}>
                  {profile.validatedAt ? "Validée" : "En attente de validation"}
                </span>
              ) : null}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field">
                <span>Nom ou structure</span>
                <input name="name" required maxLength={120} defaultValue={profile?.name ?? ""} />
              </label>
              <label className="field">
                <span>Profil</span>
                <select name="kind" defaultValue={profile?.kind ?? "business_angel"} required>
                  {INVESTOR_KINDS.map((item) => (
                    <option key={item} value={item}>
                      {INVESTOR_KIND_LABELS[item]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Secteurs suivis</span>
                <input name="sectors" list="invest-sectors" maxLength={200} defaultValue={profile?.sectors ?? ""} placeholder="Agro-industrie, Numérique" />
                <datalist id="invest-sectors">
                  {SECTORS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </label>
              <label className="field">
                <span>Stades appréciés</span>
                <input name="stages" maxLength={200} defaultValue={profile?.stages ?? ""} placeholder="Démarrage, Croissance" />
              </label>
              <label className="field">
                <span>Montant minimum envisagé (FCFA)</span>
                <input name="ticketMin" inputMode="numeric" defaultValue={profile?.ticketMin ?? ""} />
              </label>
              <label className="field">
                <span>Montant maximum envisagé (FCFA)</span>
                <input name="ticketMax" inputMode="numeric" defaultValue={profile?.ticketMax ?? ""} />
              </label>
              <label className="field">
                <span>Ville</span>
                <input name="city" maxLength={80} defaultValue={profile?.city ?? ""} />
              </label>
              <label className="field">
                <span>Contact (partagé après mise en relation)</span>
                <input name="contact" maxLength={200} defaultValue={profile?.contact ?? ""} placeholder="email ou téléphone" />
              </label>
            </div>
            <label className="field">
              <span>Votre démarche</span>
              <textarea name="description" required minLength={20} maxLength={2000} defaultValue={profile?.description ?? ""} />
            </label>
            <SubmitButton variant="btn btn-green w-fit">{profile ? "Mettre à jour ma fiche" : "Créer ma fiche"}</SubmitButton>
          </form>
          {profile ? (
            <form action={removeInvestor}>
              <SubmitButton variant="btn btn-ghost btn-small">Retirer ma fiche</SubmitButton>
            </form>
          ) : null}
        </Section>
      ) : null}
    </div>
  );
}

function IntroRow({
  intro,
  memberId,
}: {
  intro: Awaited<ReturnType<typeof listMyIntros>>[number];
  memberId: string;
}) {
  const mine = intro.project.ownerId === memberId;
  const other = mine ? (intro.investor.investorProfile?.name ?? personName(intro.investor)) : personName(intro.project.owner);
  const awaitingMe = intro.status === "demandee" && intro.initiatorId !== memberId;
  return (
    <article className="card flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <IntroBadge status={intro.status} />
          {awaitingMe ? <span className="chip chip-gold">Réponse attendue</span> : null}
        </div>
        <p className="mt-2 font-bold break-words text-navy">{intro.project.title}</p>
        <p className="text-xs text-ink/55">Avec {other}</p>
      </div>
      <Link className="btn btn-small" href={`/invest/echanges/${intro.id}`}>
        Ouvrir
      </Link>
    </article>
  );
}

function Section({
  id,
  kicker,
  title,
  action,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid scroll-mt-24 gap-3">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-green uppercase">{kicker}</p>
          <h2 id={`${id}-title`} className="mt-1 text-xl font-bold text-navy sm:text-2xl">
            {title}
          </h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function Placeholder({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="card px-5 py-8 text-center text-sm text-ink/65">
      {text}
      {children ? <div>{children}</div> : null}
    </div>
  );
}
