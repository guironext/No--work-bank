import { InvitationsPanel } from "@/components/invitations-panel";
import { requireMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Invitations" };

export default async function ManagerInvitationsPage() {
  const member = await requireMember();
  return (
    <div className="mx-auto w-full max-w-4xl pb-4">
      <InvitationsPanel member={member} />
    </div>
  );
}
