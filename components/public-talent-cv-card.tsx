import Image from "next/image";
import Link from "next/link";

export type PublicTalentCvCardData = {
  id: string;
  firstName: string;
  lastName: string;
  headline: string | null;
  domain: string | null;
  city: string | null;
  countryCode: string;
  availability: string | null;
  bio: string | null;
  photoUrl: string | null;
  professionalId: string;
  skills: { id: string; name: string }[];
  experience: { title: string; organization: string; current: boolean } | null;
  education: { title: string; institution: string; year: string | null } | null;
  /** Détails supplémentaires, affichés par la grande carte (page /talents). */
  educationLevel?: string | null;
  jobType?: string | null;
  experiences?: {
    id: string;
    title: string;
    organization: string;
    current: boolean;
    startDate: string | null;
    endDate: string | null;
  }[];
  educations?: { id: string; title: string; institution: string; year: string | null }[];
};

type Labels = {
  experience: string;
  education: string;
  profile: string;
  view: string;
  noPhoto: string;
  /** Libellés de la grande carte. */
  skills?: string;
  current?: string;
};

function period(item: { current: boolean; startDate: string | null; endDate: string | null }, current: string) {
  const end = item.current ? current : item.endDate;
  if (item.startDate && end) return `${item.startDate} – ${end}`;
  return item.startDate || end || "";
}

export function PublicTalentCvCard({
  talent,
  labels,
  actions,
  canView = true,
  size = "default",
}: {
  talent: PublicTalentCvCardData;
  /** Affiche le lien « Voir le CV ». Masqué pour les visiteurs sans session et pour les candidats. */
  canView?: boolean;
  /** Zone d'actions (espace manager), placée au-dessus du lien qui couvre la carte. */
  actions?: React.ReactNode;
  labels: Labels;
  /** `large` : carte plus grande avec plus d'informations (page /talents). */
  size?: "default" | "large";
}) {
  const large = size === "large";
  const fullName = `${talent.firstName} ${talent.lastName}`.trim();
  const initials = `${talent.firstName.charAt(0)}${talent.lastName.charAt(0)}`.toUpperCase();
  const title = talent.headline || talent.domain || labels.profile;
  const currentLabel = labels.current ?? "Actuel";
  const experiences = large && talent.experiences?.length ? talent.experiences : null;
  const educations = large && talent.educations?.length ? talent.educations : null;
  const facts = large
    ? [talent.domain, talent.educationLevel, talent.jobType].filter(
        (value): value is string => Boolean(value) && value !== title,
      )
    : [];

  return (
    <article
      className={`card group relative flex h-full min-w-0 flex-col overflow-hidden ${
        canView ? "transition duration-200 hover:-translate-y-1 hover:shadow-lg" : ""
      }`}
    >
      <div
        aria-hidden="true"
        className={`shrink-0 ${large ? "h-28 sm:h-32" : "h-20 sm:h-24"}`}
        style={{ background: "linear-gradient(120deg, #08356f 0%, #0b427d 55%, #148a3c 100%)" }}
      />

      <div className={`flex items-end gap-3 px-4 ${large ? "-mt-16 sm:px-6" : "-mt-12 sm:px-5"}`}>
        <div
          className={`relative shrink-0 overflow-hidden rounded-full border-4 border-white bg-green/10 shadow-md ${
            large ? "size-32" : "size-24"
          }`}
        >
          {talent.photoUrl ? (
            <Image
              src={talent.photoUrl}
              alt={fullName}
              fill
              sizes={large ? "128px" : "96px"}
              className="object-cover"
            />
          ) : (
            <span
              role="img"
              aria-label={labels.noPhoto}
              className={`grid size-full place-items-center font-extrabold text-green ${large ? "text-4xl" : "text-2xl"}`}
            >
              {initials}
            </span>
          )}
        </div>
        {talent.availability ? (
          <span className="mb-1 max-w-full truncate rounded-full bg-green/10 px-2.5 py-1 text-[11px] font-bold text-green">
            {talent.availability}
          </span>
        ) : null}
      </div>

      <div
        className={`flex flex-1 flex-col px-4 pt-3 pb-4 ${large ? "gap-4 sm:px-6 sm:pb-6" : "gap-3 sm:px-5 sm:pb-5"}`}
      >
        <header className="min-w-0">
          <h3 className={`display leading-tight text-navy ${large ? "text-2xl" : "truncate text-xl"}`}>{fullName}</h3>
          <p className={`mt-0.5 font-semibold text-blue ${large ? "text-base" : "truncate text-sm"}`}>{title}</p>
          {talent.city ? (
            <p className="mt-1 flex items-center gap-1 text-xs text-ink/60">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-3.5 shrink-0">
                <path d="M5 8.5C5 12.6 10 17 10 17s5-4.4 5-8.5a5 5 0 0 0-10 0Z" strokeLinejoin="round" />
                <circle cx="10" cy="8.5" r="1.8" />
              </svg>
              <span className="truncate">
                {talent.city} · {talent.countryCode}
              </span>
            </p>
          ) : null}
        </header>

        {facts.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {facts.map((fact) => (
              <li key={fact} className="rounded-full border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-navy/80">
                {fact}
              </li>
            ))}
          </ul>
        ) : null}

        {talent.bio ? (
          <p className={`text-sm leading-6 text-ink/70 ${large ? "line-clamp-5" : "line-clamp-2 leading-5"}`}>{talent.bio}</p>
        ) : null}

        {experiences || educations ? (
          <div className="grid gap-4 border-t border-line pt-4 text-sm">
            {experiences ? (
              <section>
                <h4 className="text-[11px] font-bold tracking-[0.14em] text-green uppercase">{labels.experience}</h4>
                <ul className="mt-2 grid gap-2.5">
                  {experiences.map((item) => (
                    <li key={item.id} className="min-w-0">
                      <p className="font-semibold text-navy">{item.title}</p>
                      <p className="text-xs text-ink/60">
                        {item.organization}
                        {period(item, currentLabel) ? ` · ${period(item, currentLabel)}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {educations ? (
              <section>
                <h4 className="text-[11px] font-bold tracking-[0.14em] text-green uppercase">{labels.education}</h4>
                <ul className="mt-2 grid gap-2.5">
                  {educations.map((item) => (
                    <li key={item.id} className="min-w-0">
                      <p className="font-semibold text-navy">{item.title}</p>
                      <p className="text-xs text-ink/60">
                        {item.institution}
                        {item.year ? ` · ${item.year}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : !large && (talent.experience || talent.education) ? (
          <dl className="grid gap-2 border-t border-line pt-3 text-sm">
            {talent.experience ? (
              <div className="min-w-0">
                <dt className="text-[11px] font-bold tracking-[0.14em] text-green uppercase">{labels.experience}</dt>
                <dd className="truncate font-semibold text-navy">{talent.experience.title}</dd>
                <dd className="truncate text-xs text-ink/60">{talent.experience.organization}</dd>
              </div>
            ) : null}
            {talent.education ? (
              <div className="min-w-0">
                <dt className="text-[11px] font-bold tracking-[0.14em] text-green uppercase">{labels.education}</dt>
                <dd className="truncate font-semibold text-navy">{talent.education.title}</dd>
                <dd className="truncate text-xs text-ink/60">
                  {talent.education.institution}
                  {talent.education.year ? ` · ${talent.education.year}` : ""}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        {talent.skills.length > 0 ? (
          <section className={large ? "border-t border-line pt-4" : undefined}>
            {large && labels.skills ? (
              <h4 className="mb-2 text-[11px] font-bold tracking-[0.14em] text-green uppercase">{labels.skills}</h4>
            ) : null}
            <ul className="flex flex-wrap gap-1.5">
              {talent.skills.map((skill) => (
                <li key={skill.id} className="chip">
                  {skill.name}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="truncate text-[11px] font-semibold tracking-wide text-ink/45">{talent.professionalId}</span>
          {canView ? (
            <Link
              href={`/talents/${talent.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-blue transition group-hover:text-navy after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {labels.view}
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5 transition-transform group-hover:translate-x-1">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          ) : null}
        </div>
        {actions ? <div className="relative z-10 border-t border-line pt-3">{actions}</div> : null}
      </div>
    </article>
  );
}
