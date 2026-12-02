import Link from "next/link";
import { KindBadge, StatusBadge } from "@/components/market-ui";
import { SubmitButton } from "@/components/submit";
import { Empty, Flash } from "@/components/ui";
import { one } from "@/lib/http";
import { toggleMarketVisibility } from "@/lib/market-actions";
import { formatDate, formatMoney, type MarketKindValue } from "@/lib/market-constants";
import { displayName, listMarketsForManager } from "@/lib/markets";

export const instant = false;
export const metadata = { title: "Marchés" };

export default async function ManagerMarketsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const markets = await listMarketsForManager();
  const hidden = markets.filter((market) => market.hiddenAt).length;

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 pb-4 sm:gap-8">
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <header className="relative isolate overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-navy via-blue to-[#0c6b30] p-5 text-white shadow-xl shadow-navy/10 sm:rounded-[1.75rem] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full border-[28px] border-white/10 sm:size-80" />
        <div className="relative min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-[#f3c56a] uppercase sm:text-xs">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f3c56a]" />
            Espace Manager · NOÉ Markets
          </p>
          <h1 className="display mt-3 text-[1.8rem] leading-tight sm:mt-4 sm:text-4xl">Marchés</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75 sm:mt-3 sm:text-base">
            Les marchés sont publiés par les membres. Masquez un marché non conforme : il disparaît du site public et son
            auteur est prévenu.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-white/90">
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{markets.length}</strong> publiés
            </span>
            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
              <strong className="text-white">{hidden}</strong> masqués
            </span>
          </div>
        </div>
      </header>

      {markets.length === 0 ? (
        <Empty title="Aucun marché publié" text="Les marchés publiés par les membres apparaîtront ici." />
      ) : (
        <div className="grid gap-3">
          {markets.map((market) => (
            <article key={market.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <KindBadge kind={market.kind as MarketKindValue} />
                  <StatusBadge status={market.status} deadline={market.deadline} />
                  {market.hiddenAt ? <span className="chip">Masqué</span> : null}
                </div>
                <Link className="mt-2 block font-bold break-words text-navy hover:text-blue" href={`/marches/${market.id}`}>
                  {market.title}
                </Link>
                <p className="text-xs text-ink/55">
                  {displayName(market.owner)} · {formatDate(market.createdAt)} · {market._count.bids} réponse(s)
                  {market.budget ? ` · ${formatMoney(market.budget, market.currency)}` : ""}
                </p>
              </div>
              <form action={toggleMarketVisibility}>
                <input type="hidden" name="marketId" value={market.id} />
                <SubmitButton variant={market.hiddenAt ? "btn btn-green btn-small" : "btn btn-ghost btn-small"}>
                  {market.hiddenAt ? "Rétablir" : "Masquer"}
                </SubmitButton>
              </form>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
