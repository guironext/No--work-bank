import { InvitationsPanel } from "@/components/invitations-panel";
import { requireMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Invitations" };

export default async function CandidatInvitationsPage() {
  const member = await requireMember();
  return <InvitationsPanel member={member} />;
}
