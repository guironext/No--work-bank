import Link from "next/link";
import { redirect } from "next/navigation";
import { PageTitle } from "@/components/ui";
import { APPLICATION_LABELS, canPostJobs } from "@/lib/constants";
import { companyByOwner, listCompanyApplications } from "@/lib/data";
import { requireMember } from "@/lib/member";
import { companyHref, receivedApplicationHref, spaceHome } from "@/lib/space";

export const instant = false;
export const metadata = { title: "Candidatures reçues" };

export default async function ReceivedApplicationsPage() {
  const member = await requireMember();
  if (!canPostJobs(member.role)) redirect(spaceHome(member.role));
  const company = await companyByOwner(member.id);
  if (!company) redirect(companyHref(member.role));
  const rows = await listCompanyApplications(company.id);
  const columns = [
    { title: "Reçu", statuses: ["envoyee", "recue"] },
    { title: "Présélectionné", statuses: ["preselectionnee"] },
    { title: "Entretien", statuses: ["entretien"] },
    { title: "Recruté", statuses: ["retenue", "recrutement_confirme"] },
  ];
  const declined = rows.filter((row) => row.application.status === "non_retenue");
  return (
    <div>
      <PageTitle title="Suivi des candidatures" text={`${company.legalName}. Faites avancer chaque dossier : reçu, présélectionné, entretien, recruté.`} />
      {rows.length === 0 ? <p className="text-sm text-ink/65">Aucune candidature reçue.</p> : null}
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {columns.map((column) => {
          const items = rows.filter((row) => column.statuses.includes(row.application.status));
          return (
            <section key={column.title} className="grid content-start gap-3">
              <header className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-navy">{column.title}</h2>
                <span className="chip">{items.length}</span>
              </header>
              {items.map((row) => (
                <Link key={row.application.id} href={receivedApplicationHref(member.role, row.application.id)} className="card grid gap-1 p-4">
                  <span className="font-semibold text-navy">{row.member.firstName} {row.member.lastName}</span>
                  <span className="text-sm text-ink/65">{row.job.title}</span>
                  <span className="text-xs font-semibold text-blue">{APPLICATION_LABELS[row.application.status]}</span>
                </Link>
              ))}
            </section>
          );
        })}
      </div>
      {declined.length > 0 ? (
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-bold text-navy">Non retenues</h2>
          <div className="grid gap-2">
            {declined.map((row) => (
              <Link key={row.application.id} href={receivedApplicationHref(member.role, row.application.id)} className="card flex items-center justify-between gap-3 p-4 text-sm">
                <span>{row.member.firstName} {row.member.lastName} · {row.job.title}</span>
                <span className="chip">{APPLICATION_LABELS.non_retenue}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
