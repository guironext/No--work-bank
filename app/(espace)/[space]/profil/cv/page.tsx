import { CvScreen } from "@/components/cv-screen";
import { one } from "@/lib/http";

export const instant = false;
export const metadata = { title: "Mon CV" };

export default async function RoleCv(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const searchParams = await props.searchParams;
  return <CvScreen error={one(searchParams.erreur)} ok={one(searchParams.ok)} />;
}
