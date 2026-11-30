import { DashboardScreen } from "@/components/dashboard-screen";

export const instant = false;
export const metadata = { title: "Tableau de bord" };

export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <DashboardScreen searchParams={props.searchParams} />;
}
