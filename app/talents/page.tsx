import { PublicFrame } from "@/components/public-frame";
import { PublicTalentCvCard } from "@/components/public-talent-cv-card";
import { ReturnButton } from "@/components/return-button";
import { Empty, PageTitle } from "@/components/ui";
import { listPublicTalentProfiles } from "@/lib/data";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Talents" };

const labels = {
  experience: "Expériences",
  education: "Formations",
  skills: "Compétences",
  current: "Aujourd’hui",
  profile: "Profil professionnel",
  view: "Voir le CV",
  noPhoto: "Photo non renseignée",
};

export default async function TalentsPage() {
  const [talents, viewer] = await Promise.all([listPublicTalentProfiles(60), getMember().catch(() => null)]);
  // Comme sur l'accueil : « Voir le CV » est réservé aux membres connectés qui ne sont pas candidats.
  const canView = Boolean(viewer?.role) && viewer?.role !== "candidat";

  return (
    <PublicFrame>
      <div className="mb-4">
        <ReturnButton fallbackHref="/" label="Retour" />
      </div>
      <PageTitle
        kicker="NOÉ TALENTS"
        title="Portefeuilles ouverts aux recruteurs"
        text="Les CV validés par l’équipe NOÉ, partagés avec l’autorisation des candidats. Le CV complet reste soumis à cette autorisation ou à une candidature."
      />
      {talents.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 sm:gap-6 2xl:grid-cols-3">
          {talents.map((talent) => (
            <PublicTalentCvCard key={talent.id} talent={talent} labels={labels} canView={canView} size="large" />
          ))}
        </div>
      ) : (
        <Empty
          title="Aucun CV validé pour le moment"
          text="Les CV apparaissent ici dès qu’un manager les a validés et que le candidat a autorisé leur partage."
        />
      )}
    </PublicFrame>
  );
}
