import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";

export type PublicTrainingCardData = {
  id: string;
  title: string;
  startDate: Date;
  validFrom: Date;
  validUntil: Date;
  description: string;
  location: string | null;
  imageUrl?: string | null;
};

export function PublicTrainingCard({ training }: { training: PublicTrainingCardData }) {
  return (
    <Link
      href={`/formations/${training.id}`}
      aria-label={`Voir plus : ${training.title}`}
      className="card group relative flex h-full min-w-0 flex-col overflow-hidden p-0 transition duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
    >
      {training.imageUrl ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gold/10 sm:aspect-[16/9]">
          <Image
            src={training.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1280px) 22rem, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-leaf shadow-sm">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5">
              <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Validée
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-gold/10 px-4 py-3 sm:px-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-leaf shadow-sm">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-3.5">
              <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Validée
          </span>
          <time dateTime={training.startDate.toISOString().slice(0, 10)} className="text-xs font-medium text-ink/55">
            Début : {formatDate(training.startDate)}
          </time>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
      {training.imageUrl ? (
        <time dateTime={training.startDate.toISOString().slice(0, 10)} className="text-xs font-medium text-ink/55">
          Début : {formatDate(training.startDate)}
        </time>
      ) : null}
      <h3 className={`${training.imageUrl ? "mt-2" : ""} line-clamp-2 break-words text-lg font-bold leading-snug text-navy transition group-hover:text-blue sm:text-xl`}>
        {training.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink/65">{training.description}</p>

      <div className="mt-4 grid gap-2 border-t border-line pt-3 text-xs text-ink/65 sm:mt-5 sm:pt-4">
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="font-semibold text-navy">Période de validité :</span>
          <time dateTime={training.validFrom.toISOString().slice(0, 10)}>{formatDate(training.validFrom)}</time>
          <span aria-hidden="true">–</span>
          <time dateTime={training.validUntil.toISOString().slice(0, 10)}>{formatDate(training.validUntil)}</time>
        </p>
        {training.location ? (
          <p className="break-words">
            <span className="font-semibold text-navy">Lieu :</span> {training.location}
          </p>
        ) : null}
      </div>

      <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-bold text-blue sm:pt-5">
        Voir plus
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 transition-transform group-hover:translate-x-1">
          <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      </div>
    </Link>
  );
}
