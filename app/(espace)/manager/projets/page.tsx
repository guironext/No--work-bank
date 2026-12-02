import Link from "next/link";

export const instant = false;
export const metadata = { title: "Projets" };

export default function ManagerProjectsPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-5">
      <header>
        <p className="text-xs font-bold tracking-[0.16em] text-green uppercase">NOÉ Projects</p>
        <h1 className="display mt-1 text-2xl text-navy sm:text-3xl">Projets</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">
          Présentez vos projets, trouvez des compétences et entrez en relation avec des structures d’accompagnement.
        </p>
      </header>
      <section className="card grid gap-3 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-navy">Bientôt disponible</h2>
        <p className="text-sm leading-6 text-ink/65">
          La publication de projets arrive prochainement. En attendant, explorez les opportunités et les talents.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/manager/opportunites" className="btn btn-gold justify-center">
            Voir les opportunités
          </Link>
          <Link href="/manager/talent" className="btn btn-ghost justify-center">
            Voir les talents
          </Link>
        </div>
      </section>
    </div>
  );
}
