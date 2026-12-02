import { InvitationDialog } from "@/components/invitation-dialog";
import { Empty, PageTitle } from "@/components/ui";
import { INVITATION_ACTIVE_LIMIT, invitableRoles, ROLES, roleLabel } from "@/lib/constants";
import { formatDate } from "@/lib/market-constants";
import { invitationState, listInvitationsBy, type InvitationState } from "@/lib/invitations";

const STATE_LABELS: Record<InvitationState, string> = {
  en_cours: "En cours",
  acceptee: "Acceptée",
  expiree: "Expirée",
  revoquee: "Remplacée",
};

const STATE_CHIPS: Record<InvitationState, string> = {
  en_cours: "chip chip-gold",
  acceptee: "chip chip-green",
  expiree: "chip",
  revoquee: "chip",
};

/** Liste et création des invitations envoyées par un compte autorisé à inviter. */
export async function InvitationsPanel({
  member,
}: {
  member: { id: string; role: string; isAdmin: boolean };
}) {
  const allowed = invitableRoles(member);
  const roles = ROLES.filter(([value]) => allowed.includes(value)).map(([value, label]) => [value, label] as const);
  const invitations = await listInvitationsBy(member.id);
  const active = invitations.filter((item) => invitationState(item) === "en_cours").length;

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageTitle
          kicker="Accès sur invitation"
          title="Invitations"
          text="Invitez une personne à rejoindre un rôle réservé. Son compte sera activé après validation par l’administrateur."
        />
        {roles.length > 0 ? <InvitationDialog className="w-full sm:w-auto" roles={roles} /> : null}
      </div>
      {!member.isAdmin ? (
        <p className="text-sm text-ink/65">
          {active} invitation{active > 1 ? "s" : ""} en cours sur {INVITATION_ACTIVE_LIMIT} autorisées. Rôles que vous
          pouvez inviter : {roles.map(([, label]) => label).join(", ") || "aucun"}.
        </p>
      ) : null}
      {invitations.length === 0 ? (
        <Empty title="Aucune invitation" text="Les invitations que vous créez apparaîtront ici." />
      ) : (
        <div className="grid gap-3">
          {invitations.map((item) => {
            const state = invitationState(item);
            return (
              <article key={item.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-semibold break-all text-navy">{item.email}</p>
                  <p className="mt-1 text-sm text-ink/65">
                    {roleLabel(item.role)} · envoyée le {formatDate(item.createdAt)}
                  </p>
                </div>
                <span className={STATE_CHIPS[state]}>{STATE_LABELS[state]}</span>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
