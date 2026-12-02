import { ManagerTalentActions } from "@/components/manager-talent-actions";
import { PublicTalentCvCard } from "@/components/public-talent-cv-card";
import { Empty } from "@/components/ui";
import { listTalentCvsForManager } from "@/lib/data";

export const instant = false;
export const metadata = { title: "Talents" };

const labels = {
  experience: "Expérience",
  education: "Formation",
  profile: "Profil professionnel",
  view: "Voir le CV",
  noPhoto: "Photo non renseignée",
};

export default async function ManagerTalentPage() {
  const talents = await listTalentCvsForManager();
  const pending = talents.filter((talent) => !talent.cvValidatedAt);
  const validated = talents.filter((talent) => talent.cvValidatedAt);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 pb-4 sm:gap-8">
      <header className="relative isolate overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-navy via-blue to-[#0c6b30] p-5 text-white shadow-xl shadow-navy/10 sm:rounded-[1.75rem] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full border-[28px] border-white/10 sm:size-80" />
        <div className="relative min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-[#f3c56a] uppercase sm:text-xs">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f3c56a]" />
            Espace Manager · NOÉ Talents
          </p>
          <h1 className="display mt-3 text-[1.8rem] leading-tight sm:mt-4 sm:text-4xl">Talents</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75 sm:mt-3 sm:text-base">
            Chaque CV généré par un candidat arrive ici pour être relu. Validez-le : il apparaît alors sur la page
            d’accueil de NOÉ si le candidat a autorisé le partage de son profil.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-white/90">
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{pending.length}</strong> à valider
            </span>
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{validated.length}</strong> validés
            </span>
          </div>
        </div>
      </header>

      {talents.length === 0 ? (
        <Empty
          title="Aucun CV à valider pour le moment"
          text="Les CV des candidats apparaissent ici dès qu’ils les génèrent depuis leur espace."
        />
      ) : (
        <>
          <TalentGroup title="À valider" kicker="En attente" items={pending} />
          <TalentGroup title="CV validés" kicker="Validés" items={validated} />
        </>
      )}
    </div>
  );
}

function TalentGroup({
  title,
  kicker,
  items,
}: {
  title: string;
  kicker: string;
  items: Awaited<ReturnType<typeof listTalentCvsForManager>>;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-green uppercase">{kicker}</p>
          <h2 className="mt-1 text-xl font-bold text-navy sm:text-2xl">{title}</h2>
        </div>
        <span className="chip">{items.length}</span>
      </header>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
        {items.map((talent) => (
          <PublicTalentCvCard
            key={talent.id}
            talent={talent}
            labels={labels}
            actions={
              <ManagerTalentActions
                id={talent.id}
                name={`${talent.firstName} ${talent.lastName}`}
                initiallyValidated={talent.cvValidatedAt !== null}
                shared={talent.shareWithRecruiters || talent.cvPublic}
              />
            }
          />
        ))}
      </div>
    </section>
  );
}
