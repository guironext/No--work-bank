import Link from "next/link";
import { SubmitButton } from "@/components/submit";
import { Empty, Flash } from "@/components/ui";
import { closeTicket } from "@/lib/actions";
import { adminOverview, listReportedMessages, listTicketsAdmin } from "@/lib/data";
import { one } from "@/lib/http";

export const instant = false;
export const metadata = { title: "Administration" };

function count(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

function MetricCard({
  label,
  value,
  note,
  featured = false,
}: {
  label: string;
  value: string;
  note: string;
  featured?: boolean;
}) {
  return (
    <article className={`card min-w-0 p-4 sm:p-5 ${featured ? "border-l-4 border-l-gold" : ""}`}>
      <p className="text-xs font-semibold leading-5 text-ink/65 sm:text-sm">{label}</p>
      <p className="mt-2 break-words text-2xl font-bold tracking-tight text-navy sm:mt-3 sm:text-4xl">{value}</p>
      <p className="mt-1.5 text-xs leading-5 text-ink/55">{note}</p>
    </article>
  );
}

const emptyStats = {
  people: 0,
  active: 0,
  verifiedPeople: 0,
  verifiedCompanies: 0,
  companies: 0,
  openJobs: 0,
  applications: 0,
  hires: 0,
};

export default async function AdminHome(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const [stats, tickets, reported] = await Promise.all([
    adminOverview(),
    listTicketsAdmin(),
    listReportedMessages(),
  ]).catch((error: unknown) => {
    console.error("Admin : données indisponibles.", error instanceof Error ? error.message : error);
    return [emptyStats, [], []] as const;
  });

  const activityMetrics = [
    { label: "Membres inscrits", value: count(stats.people), note: "Depuis l’ouverture de la plateforme", featured: true },
    { label: "Actifs sur 30 jours", value: count(stats.active), note: "Membres vus au cours des 30 derniers jours", featured: true },
    { label: "Offres publiées", value: count(stats.openJobs), note: "Offres actuellement en ligne" },
    { label: "Candidatures", value: count(stats.applications), note: "Toutes les candidatures reçues" },
  ];

  const overviewMetrics = [
    { label: "Profils vérifiés", value: count(stats.verifiedPeople), note: "Membres vérifiés" },
    { label: "Entreprises", value: count(stats.companies), note: "Organisations enregistrées" },
    { label: "Entreprises vérifiées", value: count(stats.verifiedCompanies), note: "Organisations validées" },
    { label: "Recrutements confirmés", value: count(stats.hires), note: "Candidatures converties en recrutement" },
  ];

  return (
    <div className="grid gap-6 sm:gap-8">
      <header className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-blue to-[#0c6b30] p-5 text-white shadow-xl shadow-navy/10 sm:rounded-[2rem] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full border border-white/10 sm:size-80" />
        <div className="relative">
          <p className="text-[11px] font-bold tracking-[0.18em] text-[#f3c56a] uppercase sm:text-xs">Espace administration</p>
          <h1 className="display mt-2 text-3xl sm:mt-3 sm:text-5xl">Vue d’ensemble</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:mt-3 sm:text-base">
            Suivez l’activité, la croissance et les opérations de NOÉ Work Bank depuis un seul endroit.
          </p>
          <div className="mt-5 grid gap-2 sm:flex sm:flex-wrap">
            <Link href="/admin/utilisateurs" className="btn btn-white w-full sm:w-auto">
              Gérer les utilisateurs
            </Link>
            <Link href="/admin/offres" className="btn btn-white w-full sm:w-auto">
              Examiner les offres
            </Link>
          </div>
        </div>
      </header>

      <Flash ok={one(sp.ok)} />

      <section aria-labelledby="activity-title" className="grid gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-green uppercase sm:text-xs">Indicateurs clés</p>
          <h2 id="activity-title" className="mt-1 text-lg font-bold text-navy sm:text-xl">Activité de la plateforme</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {activityMetrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>
      </section>

      <section aria-labelledby="overview-title" className="grid gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-green uppercase sm:text-xs">Suivi opérationnel</p>
          <h2 id="overview-title" className="mt-1 text-lg font-bold text-navy sm:text-xl">Qualité et développement</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {overviewMetrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div aria-labelledby="tickets-title" className="card min-w-0 p-4 sm:p-6">
          <header className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.16em] text-green uppercase sm:text-xs">Assistance</p>
              <h2 id="tickets-title" className="mt-1 text-lg font-bold text-navy sm:text-xl">Réclamations</h2>
            </div>
            <span className="chip shrink-0">{tickets.length}</span>
          </header>
          {tickets.length > 0 ? (
            <div className="grid gap-3">
              {tickets.map((ticket) => (
                <form
                  key={ticket.id}
                  action={closeTicket}
                  className="grid gap-3 rounded-2xl border border-line bg-paper/60 p-4 sm:grid-cols-[1fr_auto] sm:items-center"
                >
                  <input type="hidden" name="ticketId" value={ticket.id} />
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-navy">{ticket.subject}</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-ink/65">{ticket.body}</p>
                  </div>
                  {ticket.status === "clos" ? (
                    <span className="chip chip-green w-fit">Clos</span>
                  ) : (
                    <SubmitButton variant="btn btn-small w-full sm:w-auto">Clore</SubmitButton>
                  )}
                </form>
              ))}
            </div>
          ) : (
            <Empty title="Aucune réclamation" text="Les nouvelles demandes apparaîtront ici." />
          )}
        </div>

        <div aria-labelledby="reports-title" className="card min-w-0 p-4 sm:p-6">
          <header className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.16em] text-green uppercase sm:text-xs">Modération</p>
              <h2 id="reports-title" className="mt-1 text-lg font-bold text-navy sm:text-xl">Messages signalés</h2>
            </div>
            <span className="chip shrink-0">{reported.length}</span>
          </header>
          {reported.length > 0 ? (
            <div className="grid gap-3">
              {reported.map((row) => (
                <article key={row.message.id} className="rounded-2xl border border-line bg-paper/60 p-4">
                  <p className="break-words text-sm font-semibold text-navy">
                    {row.sender.firstName} {row.sender.lastName}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-ink/70">
                    {row.message.body}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <Empty title="Aucun signalement" text="Les messages signalés apparaîtront ici." />
          )}
        </div>
      </section>
    </div>
  );
}
