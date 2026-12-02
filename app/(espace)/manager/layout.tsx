import { redirect } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { NavbarManager } from "@/components/navbarManager";
import { requireMember } from "@/lib/member";
import { spaceHome } from "@/lib/space";

export const instant = false;

export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  if (member.role !== "manager") redirect(spaceHome(member.role));

  return (
    <>
      <div className="min-h-[calc(100vh-4rem)] lg:grid lg:grid-cols-[76px_minmax(0,1fr)]">
        <div className="relative hidden lg:block">
          <NavbarManager />
        </div>
        <div className="min-w-0 px-3 py-4 pb-24 sm:px-6 sm:py-6 lg:pb-6">{children}</div>
      </div>
      <AppNav variant="bottom" role="manager" />
    </>
  );
}
