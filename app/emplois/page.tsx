import { JobCard } from "@/components/job-card";
import { SubmitButton } from "@/components/submit";
import { PublicFrame } from "@/components/public-frame";
import { Flash, PageTitle } from "@/components/ui";
import { deleteJobAlert, saveJobAlert } from "@/lib/actions";
import { CONTRACTS, SECTORS } from "@/lib/constants";
import { listJobAlerts, listJobs } from "@/lib/data";
import { one } from "@/lib/http";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Emplois" };

export default async function JobsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const q = one(sp.q);
  const city = one(sp.ville);
  const sector = one(sp.secteur);
  const contract = one(sp.contrat);
  const min = Number(one(sp.salaire)) || undefined;
  const [rows, member] = await Promise.all([
    listJobs({ q, city, sector, contract, min }),
    getMember(),
  ]);
  const alerts = member ? await listJobAlerts(member.id) : [];
  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <PageTitle
        kicker="NOÉ JOBS"
        title="Offres, stages et missions"
        text="Recherchez par métier, secteur, ville et rémunération. Les fiches marquées Démo présentent le catalogue en attendant les entreprises vérifiées."
      />
      <form id="recherche" action="/emplois" className="card mb-6 grid scroll-mt-24 gap-3 p-4 md:grid-cols-6">
        <label className="field md:col-span-2">
          <span>Métier ou compétence</span>
          <input name="q" defaultValue={q} placeholder="développeur, comptable…" />
        </label>
        <label className="field">
          <span>Ville</span>
          <input name="ville" defaultValue={city} placeholder="Abidjan" />
        </label>
        <label className="field">
          <span>Secteur</span>
          <select name="secteur" defaultValue={sector}>
            <option value="">Tous</option>
            {SECTORS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Contrat</span>
          <select name="contrat" defaultValue={contract}>
            <option value="">Tous</option>
            {CONTRACTS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Rémunération min.</span>
          <input name="salaire" inputMode="numeric" defaultValue={min ? String(min) : ""} placeholder="200000" />
        </label>
        <button className="btn md:col-span-6" type="submit">
          Rechercher
        </button>
      </form>
      <section id="alertes" className="card mb-6 scroll-mt-24 grid gap-4 p-4">
        <div>
          <h2 className="font-bold text-navy">Alertes emploi</h2>
          <p className="mt-1 text-sm leading-6 text-ink/65">
            Recevez une notification lorsqu’une offre correspond à un métier, une ville ou un contrat.
          </p>
        </div>
        {member ? (
          <>
            <form action={saveJobAlert} className="grid gap-3 md:grid-cols-4">
              <label className="field md:col-span-2">
                <span>Métier ou compétence</span>
                <input name="keyword" maxLength={80} placeholder="comptable, développeur…" />
              </label>
              <label className="field">
                <span>Ville</span>
                <input name="city" maxLength={80} placeholder="Abidjan" />
              </label>
              <label className="field">
                <span>Contrat</span>
                <select name="contractType" defaultValue="">
                  <option value="">Tous</option>
                  {CONTRACTS.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <SubmitButton>Créer l’alerte</SubmitButton>
            </form>
            {alerts.length > 0 ? (
              <ul className="grid gap-2">
                {alerts.map((alert) => (
                  <li key={alert.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-paper px-3 py-2 text-sm">
                    <span>
                      {[alert.keyword, alert.city, alert.contractType].filter(Boolean).join(" · ") || "Toutes les offres"}
                    </span>
                    <form action={deleteJobAlert}>
                      <input type="hidden" name="alertId" value={alert.id} />
                      <SubmitButton variant="btn btn-ghost btn-small">Retirer</SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <a className="btn w-fit" href="/sign-in?redirect_url=/emplois%23alertes">
            Se connecter pour créer une alerte
          </a>
        )}
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((row) => (
          <JobCard key={row.job.id} job={row.job} company={row.company} />
        ))}
      </div>
      {rows.length === 0 ? <p className="text-sm text-ink/70">Aucune offre ne correspond à ces critères.</p> : null}
    </PublicFrame>
  );
}
