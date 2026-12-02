import Image from "next/image";
import { ManagerTrainingActions } from "@/components/manager-training-actions";
import { ManagerTrainingDialog } from "@/components/manager-training-dialog";
import { Empty } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { listManagerTrainings } from "@/lib/data";
import { requireMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Formations" };

export default async function ManagerTrainingPage() {
  const [trainings, member] = await Promise.all([listManagerTrainings(), requireMember()]);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 sm:gap-8">
      <header className="relative isolate flex flex-col gap-5 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-blue to-[#0c6b30] p-5 text-white shadow-xl shadow-navy/10 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 size-64 rounded-full border-[28px] border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-36 size-56 rounded-full border-[22px] border-white/5" />
        <div className="relative min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#f3c56a] uppercase sm:text-xs">
            Espace Manager · Formation
          </p>
          <h1 className="display mt-3 text-3xl sm:text-4xl">Formations</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
            Ajoutez une formation, puis validez-la vous-même. Elle n’est publiée qu’après votre validation.
          </p>
        </div>
        <div className="relative shrink-0">
          <ManagerTrainingDialog />
        </div>
      </header>

      <section aria-labelledby="manager-training-list-title" className="grid gap-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-green uppercase">Votre espace formation</p>
            <h2 id="manager-training-list-title" className="mt-1 text-xl font-bold text-navy sm:text-2xl">
              Toutes les formations
            </h2>
          </div>
          {trainings.length > 0 ? (
            <span className="chip">
              {trainings.length} {trainings.length === 1 ? "formation" : "formations"}
            </span>
          ) : null}
        </header>

        {trainings.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {trainings.map((training) => {
              const details = [
                ["Lieu", training.location],
                ["Contact", training.contact],
                ["Personnes à contacter", training.contactPeople],
              ].filter((detail): detail is [string, string] => Boolean(detail[1]));
              const validated = training.validatedAt !== null;

              return (
                <article
                  key={training.id}
                  className="card group flex min-w-0 flex-col overflow-hidden p-0 transition-shadow hover:shadow-lg"
                >
                  {training.imageUrl ? (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gold/10 sm:aspect-[16/9]">
                      <Image
                        src={training.imageUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 32rem, 100vw"
                        className="object-cover"
                      />
                      <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${validated ? "bg-white/95 text-leaf" : "bg-white/95 text-[#82570d]"}`}>
                        {validated ? "Validée" : "À valider"}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-gold/10 px-4 py-3 sm:px-5">
                      <p className="text-[11px] font-bold tracking-[0.14em] text-green uppercase">Formation</p>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${validated ? "bg-white text-leaf" : "bg-white text-[#82570d]"}`}>
                        {validated ? "Validée" : "À valider"}
                      </span>
                    </div>
                  )}

                  <div
                    tabIndex={0}
                    aria-label={`Contenu de la formation ${training.title}`}
                    className="max-h-80 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 [scrollbar-width:thin] sm:px-5"
                  >
                    <h3 className="break-words text-lg font-bold leading-snug text-navy sm:text-xl">
                      {training.title}
                    </h3>

                    <dl className="mt-4 grid gap-3 rounded-2xl bg-paper p-3 sm:p-4">
                      <div className="min-w-0">
                        <dt className="text-xs font-semibold text-ink/50">Début de formation</dt>
                        <dd className="mt-1">
                          <time dateTime={training.startDate.toISOString().slice(0, 10)} className="text-sm font-medium text-navy">
                            {formatDate(training.startDate)}
                          </time>
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-xs font-semibold text-ink/50">Période de validité</dt>
                        <dd className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-navy">
                          <time dateTime={training.validFrom.toISOString().slice(0, 10)}>{formatDate(training.validFrom)}</time>
                          <span aria-hidden="true" className="text-ink/40">→</span>
                          <time dateTime={training.validUntil.toISOString().slice(0, 10)}>{formatDate(training.validUntil)}</time>
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4">
                      <h4 className="text-sm font-bold text-navy">Description</h4>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-ink/75">
                        {training.description}
                      </p>
                    </div>

                    {details.length > 0 || training.registrationLink ? (
                      <dl className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
                        {details.map(([label, value]) => (
                          <div key={label} className="min-w-0">
                            <dt className="text-xs font-semibold text-ink/50">{label}</dt>
                            <dd className="mt-1 whitespace-pre-line break-words text-sm text-navy">{value}</dd>
                          </div>
                        ))}
                        {training.registrationLink ? (
                          <div className="min-w-0">
                            <dt className="text-xs font-semibold text-ink/50">Lien d’inscription</dt>
                            <dd className="mt-1">
                              <a
                                href={training.registrationLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="break-all text-sm font-semibold text-blue underline decoration-blue/30 underline-offset-4 hover:decoration-blue"
                              >
                                Ouvrir le lien
                              </a>
                            </dd>
                          </div>
                        ) : null}
                      </dl>
                    ) : null}
                  </div>

                  <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                    <ManagerTrainingActions
                      id={training.id}
                      title={training.title}
                      initiallyValidated={validated}
                      ownedByViewer={training.managerId === member.id}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <Empty
            title="Aucune formation pour le moment"
            text="Ajoutez votre première formation. Elle restera en attente jusqu’à ce que vous la validiez."
          />
        )}
      </section>
    </div>
  );
}
