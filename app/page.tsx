import { Suspense } from "react";
import Link from "next/link";
import { HomeView } from "@/components/home-view";
import { JobCard } from "@/components/job-card";
import {
  listJobs,
  listValidatedManagerExamConcours,
  listValidatedManagerEmploymentPosts,
  listValidatedManagerOnlineEmploymentPosts,
  listPublicTalentCards,
  listValidatedManagerCompanyListings,
  listValidatedManagerTrainings,
  listValidatedOpportunities,
} from "@/lib/data";
import { getLocale } from "@/lib/locale";
import { intelligenceHighlights } from "@/lib/intelligence";
import { listLatestProjects } from "@/lib/invest";
import { listLatestOpenMarkets } from "@/lib/markets";
import { getMember } from "@/lib/member";

export const instant = false;

async function loadOrEmpty<T>(label: string, query: () => Promise<T[]>): Promise<T[]> {
  try {
    return await query();
  } catch (error) {
    console.error(
      `Accueil : ${label} ignoré.`,
      error instanceof Error ? error.message : error,
    );
    return [];
  }
}

async function LocalizedHome() {
  const locale = await getLocale();
  const [rows, opportunities, managerEmploymentPosts, managerTrainings, managerExamConcours, onlineEmploymentPosts, companyListings, talents, markets, investProjects, intelligence, member] =
    await Promise.all([
      loadOrEmpty("offres", listJobs),
      loadOrEmpty("opportunités", listValidatedOpportunities),
      loadOrEmpty("emplois et stages", listValidatedManagerEmploymentPosts),
      loadOrEmpty("formations", listValidatedManagerTrainings),
      loadOrEmpty("concours", listValidatedManagerExamConcours),
      loadOrEmpty("emplois en ligne", listValidatedManagerOnlineEmploymentPosts),
      loadOrEmpty("entreprises", listValidatedManagerCompanyListings),
      loadOrEmpty("talents", listPublicTalentCards),
      loadOrEmpty("marchés", listLatestOpenMarkets),
      loadOrEmpty("projets à financer", listLatestProjects),
      loadOrEmpty("intelligence", intelligenceHighlights),
      getMember().catch((error: unknown) => {
        console.error(
          "Accueil : profil ignoré.",
          error instanceof Error ? error.message : error,
        );
        return null;
      }),
    ]);
  const recentJobs = rows.slice(0, 3);
  const preview =
    recentJobs.length > 0 ? (
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-green uppercase">NOÉ JOBS</p>
            <h2 className="display mt-2 text-3xl text-navy sm:text-4xl">
              {locale === "en" ? "Recent opportunities" : "Opportunités récentes"}
            </h2>
          </div>
          <Link className="btn btn-ghost btn-small" href="/emplois">
            {locale === "en" ? "All openings" : "Toutes les offres"}
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {recentJobs.map((row) => (
            <JobCard key={row.job.id} job={row.job} company={row.company} />
          ))}
        </div>
      </section>
    ) : null;
  return (
    <HomeView
      locale={locale}
      jobs={preview}
      opportunities={opportunities}
      employmentPosts={managerEmploymentPosts}
      formations={managerTrainings}
      examsConcours={managerExamConcours}
      onlineEmploymentPosts={onlineEmploymentPosts}
      companyListings={companyListings}
      talents={talents}
      markets={markets}
      investProjects={investProjects}
      intelligence={intelligence}
      managerControls={member?.role === "manager" && member.approvalStatus === "approved"}
      canViewTalentCv={Boolean(member?.role) && member?.role !== "candidat"}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<HomeView locale="fr" />}>
      <LocalizedHome />
    </Suspense>
  );
}
