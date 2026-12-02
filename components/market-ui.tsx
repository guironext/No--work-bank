import Link from "next/link";
import {
  BID_STATUS_LABELS,
  formatDate,
  formatMoney,
  isPast,
  MARKET_KIND_LABELS,
  MARKET_STATUS_LABELS,
  type MarketKindValue,
} from "@/lib/market-constants";
import { displayName } from "@/lib/markets";

const KIND_TONE: Record<MarketKindValue, string> = {
  appel_offres: "bg-navy/10 text-navy",
  demande_cotation: "bg-gold/20 text-[#82570d]",
  commande: "bg-green/12 text-leaf",
};

export function KindBadge({ kind }: { kind: MarketKindValue }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${KIND_TONE[kind]}`}>
      {MARKET_KIND_LABELS[kind]}
    </span>
  );
}

export function StatusBadge({ status, deadline }: { status: keyof typeof MARKET_STATUS_LABELS; deadline?: Date | null }) {
  const expired = status === "ouvert" && isPast(deadline);
  const label = expired ? "Échéance dépassée" : MARKET_STATUS_LABELS[status];
  const tone =
    status === "ouvert" && !expired
      ? "bg-green/12 text-leaf"
      : status === "attribue"
        ? "bg-blue/10 text-blue"
        : "bg-ink/8 text-ink/60";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{label}</span>;
}

export function BidBadge({ status }: { status: keyof typeof BID_STATUS_LABELS }) {
  const tone =
    status === "retenue"
      ? "bg-green/12 text-leaf"
      : status === "refusee" || status === "retiree"
        ? "bg-ink/8 text-ink/60"
        : status === "en_etude"
          ? "bg-gold/20 text-[#82570d]"
          : "bg-blue/10 text-blue";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{BID_STATUS_LABELS[status]}</span>;
}

export function Stars({ value, count }: { value: number; count?: number }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1.5 text-sm" aria-label={`Note ${value.toFixed(1)} sur 5`}>
      <span aria-hidden="true" className="tracking-tight text-gold">
        {"★".repeat(rounded)}
        <span className="text-ink/20">{"★".repeat(5 - rounded)}</span>
      </span>
      <span className="text-xs font-semibold text-ink/60">
        {value.toFixed(1)}
        {count !== undefined ? ` (${count})` : ""}
      </span>
    </span>
  );
}

export function MarketTabs({ current }: { current: "marches" | "prestataires" | "espace" | "publier" }) {
  const tabs = [
    { id: "marches", href: "/marches", label: "Marchés" },
    { id: "prestataires", href: "/marches/prestataires", label: "Fournisseurs & sous-traitants" },
    { id: "espace", href: "/marches/mon-espace", label: "Mon espace" },
    { id: "publier", href: "/marches/publier", label: "Publier" },
  ] as const;
  return (
    <nav aria-label="Navigation NOÉ Markets" className="-mx-1 mb-6 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === current ? "page" : undefined}
          className={`market-tab ${tab.id === current ? "market-tab-on" : ""}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

export function MarketHero({
  kicker = "NOÉ MARKETS",
  title,
  text,
  children,
}: {
  kicker?: string;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="relative isolate mb-6 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-blue to-[#0c6b30] px-5 py-7 text-white shadow-xl shadow-navy/10 sm:px-8 sm:py-9">
      <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 size-64 rounded-full border-[28px] border-white/10 sm:size-80" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 right-1/4 size-56 rounded-full border border-white/10" />
      <div className="relative max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-white/90 uppercase ring-1 ring-white/15 sm:text-xs">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
          {kicker}
        </span>
        <h1 className="display mt-4 text-3xl leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">{text}</p>
        {children ? <div className="mt-5 flex flex-wrap gap-2">{children}</div> : null}
      </div>
    </header>
  );
}

export type MarketCardData = {
  id: string;
  kind: MarketKindValue;
  title: string;
  description: string;
  sector: string | null;
  city: string | null;
  budget: number | null;
  currency: string;
  deadline: Date | null;
  status: keyof typeof MARKET_STATUS_LABELS;
  createdAt: Date;
  owner: { firstName: string; lastName: string; marketProvider?: { name: string } | null };
  _count: { bids: number };
};

export function MarketCard({ market }: { market: MarketCardData }) {
  const budget = formatMoney(market.budget, market.currency);
  const deadline = formatDate(market.deadline);
  return (
    <article className="card group relative flex min-w-0 flex-col p-4 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <KindBadge kind={market.kind} />
        <StatusBadge status={market.status} deadline={market.deadline} />
      </div>
      <h3 className="mt-3 break-words text-lg leading-snug font-bold text-navy">
        <Link
          href={`/marches/${market.id}`}
          className="market-card-link after:absolute after:inset-0 after:rounded-[1.25rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          {market.title}
        </Link>
      </h3>
      <p className="mt-1 text-xs font-semibold text-ink/55">Par {displayName(market.owner)}</p>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink/70">{market.description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line pt-3 text-xs">
        {budget ? (
          <div>
            <dt className="text-ink/50">Budget</dt>
            <dd className="font-bold text-navy">{budget}</dd>
          </div>
        ) : null}
        {deadline ? (
          <div>
            <dt className="text-ink/50">Date limite</dt>
            <dd className="font-bold text-navy">{deadline}</dd>
          </div>
        ) : null}
        {market.city || market.sector ? (
          <div className="col-span-2 text-ink/65">{[market.sector, market.city].filter(Boolean).join(" · ")}</div>
        ) : null}
      </dl>
      <p className="mt-3 text-xs font-semibold text-blue">
        {market._count.bids} {market._count.bids === 1 ? "soumission" : "soumissions"}
      </p>
    </article>
  );
}
