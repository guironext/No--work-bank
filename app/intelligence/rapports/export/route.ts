import { buildReport, parseReportParams, reportToCsv } from "@/lib/intelligence";

export async function GET(request: Request) {
  const params = parseReportParams(Object.fromEntries(new URL(request.url).searchParams));
  const report = await buildReport(params);
  const name = `noe-intelligence-${report.period.key}-${params.year}${params.country ? `-${params.country}` : ""}.csv`;
  return new Response(reportToCsv(report), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
