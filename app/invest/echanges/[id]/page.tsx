import Link from "next/link";
import { notFound } from "next/navigation";
import { InvestGate, investGateReason } from "@/components/invest-gate";
import { InvestNotice, IntroBadge } from "@/components/invest-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Flash } from "@/components/ui";
import { one } from "@/lib/http";
import { getIntro, personName } from "@/lib/invest";
import {
  abandonIntro,
  concludeIntro,
  postMessage,
  proposeMeeting,
  respondIntro,
  respondMeeting,
} from "@/lib/invest-actions";
import { MEETING_MODE_LABELS, MEETING_STATUS_LABELS } from "@/lib/invest-constants";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Échange NOÉ Invest" };

const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "UTC" });

export default async function IntroPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([props.params, props.searchParams]);
  const member = await getMember();
  const reason = investGateReason(member, "any");
  if (!member || reason === "anon" || reason === "pending") {
    return (
      <PublicFrame>
        <InvestGate reason={reason ?? "anon"} need="any" next={`/invest/echanges/${id}`} />
      </PublicFrame>
    );
  }

  const intro = await getIntro(id);
  const isOwner = intro?.project.ownerId === member.id;
  const isInvestor = intro?.investorId === member.id;
  if (!intro || (!isOwner && !isInvestor)) notFound();

  const investorName = intro.investor.investorProfile?.name ?? personName(intro.investor);
  const ownerName = personName(intro.project.owner);
  const otherName = isOwner ? investorName : ownerName;
  const awaitingMe = intro.status === "demandee" && intro.initiatorId !== member.id;
  const active = intro.status === "en_discussion";

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <Link
        href="/invest/mon-espace"
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-blue transition hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
          <path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Mon espace NOÉ Invest
      </Link>

      <header className="mt-3 rounded-[1.75rem] bg-gradient-to-br from-navy via-blue to-leaf px-5 py-6 text-white shadow-xl shadow-navy/15 sm:px-8 sm:py-8">
        <IntroBadge status={intro.status} />
        <h1 className="display mt-3 break-words text-2xl leading-tight sm:text-4xl">
          <Link href={`/invest/${intro.project.id}`} className="hover:underline">
            {intro.project.title}
          </Link>
        </h1>
        <p className="mt-2 text-sm text-white/80">
          Échange avec <strong className="text-white">{otherName}</strong>
        </p>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 content-start gap-5">
          <article className="card p-5">
            <h2 className="text-sm font-bold text-navy">Demande initiale</h2>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-ink/75">{intro.message}</p>
            {awaitingMe ? (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                <form action={respondIntro}>
                  <input type="hidden" name="introId" value={intro.id} />
                  <input type="hidden" name="decision" value="accept" />
                  <SubmitButton variant="btn btn-green btn-small">Accepter la mise en relation</SubmitButton>
                </form>
                <form action={respondIntro}>
                  <input type="hidden" name="introId" value={intro.id} />
                  <input type="hidden" name="decision" value="refuse" />
                  <SubmitButton variant="btn btn-ghost btn-small">Refuser</SubmitButton>
                </form>
              </div>
            ) : intro.status === "demandee" ? (
              <p className="mt-3 text-sm text-ink/60">En attente de la réponse de {otherName}.</p>
            ) : null}
          </article>

          {intro.status === "conclu" ? (
            <article className="card border-green/30 p-5">
              <h2 className="text-sm font-bold text-leaf">Partenariat conclu</h2>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-ink/75">{intro.outcome}</p>
            </article>
          ) : null}

          {intro.status === "en_discussion" || intro.status === "conclu" || intro.messages.length > 0 ? (
            <section aria-labelledby="messages-title" className="card p-5">
              <h2 id="messages-title" className="text-lg font-bold text-navy">
                Discussion
              </h2>
              {intro.messages.length === 0 ? (
                <p className="mt-3 text-sm text-ink/60">Aucun message pour le moment.</p>
              ) : (
                <ol className="mt-3 grid gap-3">
                  {intro.messages.map((message) => {
                    const mine = message.authorId === member.id;
                    return (
                      <li key={message.id} className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-6 ${mine ? "ml-auto bg-navy text-white" : "bg-paper text-ink/80"}`}>
                        <p className={`text-[11px] font-bold ${mine ? "text-white/70" : "text-ink/50"}`}>
                          {mine ? "Vous" : personName(message.author)} · {dateTime.format(message.createdAt)}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap break-words">{message.body}</p>
                      </li>
                    );
                  })}
                </ol>
              )}
              {active ? (
                <form action={postMessage} className="mt-4 grid gap-3">
                  <input type="hidden" name="introId" value={intro.id} />
                  <label className="field">
                    <span>Votre message</span>
                    <textarea name="body" required maxLength={4000} rows={3} />
                  </label>
                  <SubmitButton variant="btn btn-small w-fit">Envoyer</SubmitButton>
                </form>
              ) : null}
            </section>
          ) : null}

          {active || intro.meetings.length > 0 ? (
            <section aria-labelledby="meetings-title" className="card p-5">
              <h2 id="meetings-title" className="text-lg font-bold text-navy">
                Rencontres professionnelles
              </h2>
              {intro.meetings.length > 0 ? (
                <ul className="mt-3 grid gap-3">
                  {intro.meetings.map((meeting) => (
                    <li key={meeting.id} className="rounded-xl bg-paper p-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-navy">{dateTime.format(meeting.scheduledAt)} (heure d’Abidjan)</p>
                        <span className="chip">{MEETING_STATUS_LABELS[meeting.status]}</span>
                      </div>
                      <p className="mt-1 text-ink/70">
                        {MEETING_MODE_LABELS[meeting.mode]}
                        {meeting.location ? ` · ${meeting.location}` : ""}
                      </p>
                      {meeting.note ? <p className="mt-1 text-ink/60">{meeting.note}</p> : null}
                      {meeting.status !== "annulee" && active ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {meeting.status === "proposee" && meeting.proposedById !== member.id ? (
                            <form action={respondMeeting}>
                              <input type="hidden" name="meetingId" value={meeting.id} />
                              <input type="hidden" name="decision" value="confirm" />
                              <SubmitButton variant="btn btn-green btn-small">Confirmer</SubmitButton>
                            </form>
                          ) : null}
                          <form action={respondMeeting}>
                            <input type="hidden" name="meetingId" value={meeting.id} />
                            <input type="hidden" name="decision" value="cancel" />
                            <SubmitButton variant="btn btn-ghost btn-small">Annuler</SubmitButton>
                          </form>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-ink/60">Aucune rencontre prévue.</p>
              )}
              {active ? (
                <form action={proposeMeeting} className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
                  <input type="hidden" name="introId" value={intro.id} />
                  <label className="field">
                    <span>Date et heure (Abidjan)</span>
                    <input type="datetime-local" name="scheduledAt" required />
                  </label>
                  <label className="field">
                    <span>Format</span>
                    <select name="mode" defaultValue="visio">
                      {(Object.keys(MEETING_MODE_LABELS) as Array<keyof typeof MEETING_MODE_LABELS>).map((mode) => (
                        <option key={mode} value={mode}>
                          {MEETING_MODE_LABELS[mode]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field sm:col-span-2">
                    <span>Lieu ou lien de connexion</span>
                    <input name="location" maxLength={300} placeholder="Lien visio, adresse…" />
                  </label>
                  <label className="field sm:col-span-2">
                    <span>Objet (optionnel)</span>
                    <input name="note" maxLength={1000} placeholder="Présentation du dossier, questions…" />
                  </label>
                  <SubmitButton variant="btn btn-small w-fit">Proposer une rencontre</SubmitButton>
                </form>
              ) : null}
            </section>
          ) : null}

          <InvestNotice compact />
        </div>

        <aside className="grid h-fit gap-4">
          <div className="card p-5">
            <h2 className="text-xs font-semibold text-ink/50">Participants</h2>
            <dl className="mt-3 grid gap-3 text-sm">
              <div>
                <dt className="text-xs text-ink/50">Porteur du projet</dt>
                <dd className="font-bold text-navy">{ownerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/50">Investisseur</dt>
                <dd className="font-bold text-navy">{investorName}</dd>
                {isOwner && (active || intro.status === "conclu") && (intro.investor.investorProfile?.contact || intro.investor.email) ? (
                  <dd className="text-xs break-words text-blue">{intro.investor.investorProfile?.contact || intro.investor.email}</dd>
                ) : null}
              </div>
            </dl>
            <Link className="btn btn-ghost btn-small mt-4 w-full" href={`/invest/${intro.project.id}`}>
              Voir le projet
            </Link>
          </div>

          {active ? (
            <div className="card grid gap-4 p-5">
              <form action={concludeIntro} className="grid gap-3">
                <input type="hidden" name="introId" value={intro.id} />
                <h2 className="text-sm font-bold text-navy">Enregistrer un partenariat conclu</h2>
                <p className="text-xs leading-5 text-ink/60">
                  Décrivez en quelques mots l’accord trouvé entre vous. NOÉ n’intervient pas dans la transaction.
                </p>
                <label className="field">
                  <span>Résumé de l’accord</span>
                  <textarea name="outcome" required minLength={10} maxLength={1500} rows={3} />
                </label>
                <SubmitButton variant="btn btn-green btn-small">Enregistrer</SubmitButton>
              </form>
            </div>
          ) : null}

          {intro.status === "demandee" || active ? (
            <form action={abandonIntro}>
              <input type="hidden" name="introId" value={intro.id} />
              <SubmitButton variant="btn btn-ghost btn-small w-full">
                {intro.status === "demandee" ? "Retirer la demande" : "Clore l’échange"}
              </SubmitButton>
            </form>
          ) : null}
        </aside>
      </div>
    </PublicFrame>
  );
}
