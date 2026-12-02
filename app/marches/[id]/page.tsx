import Link from "next/link";
import { notFound } from "next/navigation";
import { gateReason, MarketGate } from "@/components/market-gate";
import { BidBadge, KindBadge, Stars, StatusBadge } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Flash } from "@/components/ui";
import { one } from "@/lib/http";
import { awardBid, closeMarket, saveBid, setBidStatus, withdrawBid } from "@/lib/market-actions";
import { formatDate, formatMoney, isPast, type MarketKindValue } from "@/lib/market-constants";
import { displayName, getMarket, getMyBid, listBidsForMarket } from "@/lib/markets";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Marché" };

export default async function MarketDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([props.params, props.searchParams]);
  const [market, member] = await Promise.all([getMarket(id), getMember()]);
  const isManager = member?.role === "manager" && member.approvalStatus === "approved";
  if (!market || (market.hiddenAt && market.ownerId !== member?.id && !isManager)) notFound();

  const isOwner = member?.id === market.ownerId;
  const [bids, myBid] = await Promise.all([
    isOwner ? listBidsForMarket(market.id) : Promise.resolve([]),
    member && !isOwner ? getMyBid(market.id, member.id) : Promise.resolve(null),
  ]);

  const budget = formatMoney(market.budget, market.currency);
  const deadline = formatDate(market.deadline);
  const expired = isPast(market.deadline);
  const acceptsBids = market.status === "ouvert" && !expired && !market.hiddenAt;
  const reason = gateReason(member);
  const path = `/marches/${market.id}`;

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <Link
        href="/marches"
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-blue transition hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
          <path d="M16 10H4m5 5-5-5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Tous les marchés
      </Link>

      <header className="relative mt-3 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-blue to-leaf px-5 py-7 text-white shadow-xl shadow-navy/15 sm:px-8 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full border-[28px] border-white/10" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <KindBadge kind={market.kind as MarketKindValue} />
            <StatusBadge status={market.status} deadline={market.deadline} />
            {market.hiddenAt ? <span className="rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-800">Masqué</span> : null}
          </div>
          <h1 className="display mt-4 max-w-3xl break-words text-3xl leading-tight sm:text-5xl">{market.title}</h1>
          <p className="mt-4 text-sm font-semibold text-white/85 sm:text-base">Publié par {displayName(market.owner)}</p>
        </div>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid min-w-0 content-start gap-5">
          <article className="card p-5 sm:p-7">
            <h2 className="text-lg font-bold text-navy">Description du besoin</h2>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-ink/75">{market.description}</p>

            {market.specs || market.specsUrl ? (
              <section className="mt-6 border-t border-line pt-5" aria-labelledby="specs-title">
                <h2 id="specs-title" className="text-lg font-bold text-navy">
                  Cahier des charges
                </h2>
                {market.specs ? (
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-ink/75">{market.specs}</p>
                ) : null}
                {market.specsUrl ? (
                  <a className="btn btn-ghost mt-4 w-fit" href={market.specsUrl} target="_blank" rel="noopener noreferrer">
                    Consulter le document
                  </a>
                ) : null}
              </section>
            ) : null}
          </article>

          {isOwner ? (
            <OwnerBids status={market.status} bids={bids} awardedBidId={market.awardedBidId} />
          ) : (
            <BidSection
              marketId={market.id}
              acceptsBids={acceptsBids}
              reason={reason}
              path={path}
              myBid={myBid}
            />
          )}
        </div>

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <h2 className="text-xs font-semibold text-ink/50">Informations clés</h2>
          <dl className="mt-3 grid gap-3 text-sm">
            {budget ? <Info label="Budget estimé" value={budget} /> : null}
            {market.quantity ? <Info label="Quantité" value={market.quantity} /> : null}
            {deadline ? <Info label="Date limite" value={deadline} /> : null}
            {market.sector ? <Info label="Secteur" value={market.sector} /> : null}
            {market.city ? <Info label="Lieu" value={market.city} /> : null}
            <Info label="Soumissions" value={String(market._count.bids)} />
            <Info label="Publié le" value={formatDate(market.createdAt) ?? ""} />
          </dl>
          {isOwner && market.status === "ouvert" ? (
            <form action={closeMarket} className="mt-5 border-t border-line pt-4">
              <input type="hidden" name="marketId" value={market.id} />
              <SubmitButton variant="btn btn-ghost btn-small w-full">Clore ce marché</SubmitButton>
            </form>
          ) : null}
        </aside>
      </div>
    </PublicFrame>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink/50">{label}</dt>
      <dd className="font-bold break-words text-navy">{value}</dd>
    </div>
  );
}

type BidSectionProps = {
  marketId: string;
  acceptsBids: boolean;
  reason: ReturnType<typeof gateReason>;
  path: string;
  myBid: Awaited<ReturnType<typeof getMyBid>>;
};

function BidSection({ marketId, acceptsBids, reason, path, myBid }: BidSectionProps) {
  if (reason) {
    return (
      <section aria-labelledby="bid-title" className="grid gap-3">
        <h2 id="bid-title" className="text-lg font-bold text-navy">
          Déposer une soumission
        </h2>
        <MarketGate reason={reason} next={path} />
      </section>
    );
  }
  const locked = myBid && (myBid.status === "retenue" || myBid.status === "refusee");
  return (
    <section aria-labelledby="bid-title" className="card p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="bid-title" className="text-lg font-bold text-navy">
          {myBid ? "Votre soumission" : "Déposer une soumission"}
        </h2>
        {myBid ? <BidBadge status={myBid.status} /> : null}
      </div>

      {myBid?.status === "retenue" ? (
        <p className="mt-3 rounded-xl bg-green/10 px-4 py-3 text-sm text-leaf">
          Votre offre est retenue. Suivez l’exécution depuis{" "}
          <Link className="font-bold underline" href="/marches/mon-espace">
            votre espace
          </Link>
          .
        </p>
      ) : null}

      {!acceptsBids && !myBid ? (
        <p className="mt-3 text-sm text-ink/65">Ce marché n’accepte plus de soumissions.</p>
      ) : locked || (!acceptsBids && myBid) ? (
        <p className="mt-3 text-sm text-ink/65">Votre réponse ne peut plus être modifiée.</p>
      ) : (
        <form action={saveBid} className="mt-4 grid gap-4">
          <input type="hidden" name="marketId" value={marketId} />
          <label className="field">
            <span>Votre offre</span>
            <textarea
              name="message"
              required
              minLength={20}
              maxLength={4000}
              defaultValue={myBid?.message ?? ""}
              placeholder="Présentez votre entreprise, votre approche et vos références."
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>Montant proposé (FCFA)</span>
              <input name="amount" inputMode="numeric" defaultValue={myBid?.amount ?? ""} placeholder="4800000" />
            </label>
            <label className="field">
              <span>Délai de réalisation</span>
              <input name="delay" maxLength={120} defaultValue={myBid?.delay ?? ""} placeholder="3 semaines" />
            </label>
          </div>
          <label className="field">
            <span>Lien vers un document (devis, dossier technique)</span>
            <input name="documentUrl" type="url" maxLength={400} defaultValue={myBid?.documentUrl ?? ""} placeholder="https://…" />
          </label>
          <div className="flex flex-wrap gap-2">
            <SubmitButton variant="btn btn-green">{myBid ? "Mettre à jour ma soumission" : "Déposer ma soumission"}</SubmitButton>
          </div>
        </form>
      )}

      {myBid && myBid.status !== "retenue" && myBid.status !== "refusee" && myBid.status !== "retiree" ? (
        <form action={withdrawBid} className="mt-3">
          <input type="hidden" name="bidId" value={myBid.id} />
          <SubmitButton variant="btn btn-ghost btn-small">Retirer ma soumission</SubmitButton>
        </form>
      ) : null}
    </section>
  );
}

function OwnerBids({
  status,
  bids,
  awardedBidId,
}: {
  status: string;
  bids: Awaited<ReturnType<typeof listBidsForMarket>>;
  awardedBidId: string | null;
}) {
  const visible = bids.filter((bid) => bid.status !== "retiree");
  return (
    <section aria-labelledby="responses-title" className="grid gap-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-green uppercase">Gestion des réponses</p>
          <h2 id="responses-title" className="mt-1 text-lg font-bold text-navy">
            Soumissions reçues ({visible.length})
          </h2>
        </div>
        <Link className="btn btn-ghost btn-small" href="/marches/mon-espace">
          Mon espace
        </Link>
      </div>

      {visible.length === 0 ? (
        <div className="card px-5 py-8 text-center text-sm text-ink/65">Aucune soumission pour le moment.</div>
      ) : (
        visible.map((bid) => {
          const amount = formatMoney(bid.amount, bid.currency);
          const open = status === "ouvert" && (bid.status === "soumise" || bid.status === "en_etude");
          return (
            <article key={bid.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold break-words text-navy">{displayName(bid.bidder)}</h3>
                  {bid.rating ? <Stars value={bid.rating.average} count={bid.rating.count} /> : <p className="text-xs text-ink/50">Pas encore évalué</p>}
                </div>
                <BidBadge status={bid.status} />
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-ink/75">{bid.message}</p>
              <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs">
                {amount ? (
                  <div>
                    <dt className="inline text-ink/50">Montant : </dt>
                    <dd className="inline font-bold text-navy">{amount}</dd>
                  </div>
                ) : null}
                {bid.delay ? (
                  <div>
                    <dt className="inline text-ink/50">Délai : </dt>
                    <dd className="inline font-bold text-navy">{bid.delay}</dd>
                  </div>
                ) : null}
                {bid.bidder.email ? (
                  <div>
                    <dt className="inline text-ink/50">Contact : </dt>
                    <dd className="inline font-bold text-navy">{bid.bidder.email}</dd>
                  </div>
                ) : null}
              </dl>
              {bid.documentUrl ? (
                <a className="mt-3 inline-block text-sm font-semibold text-blue underline" href={bid.documentUrl} target="_blank" rel="noopener noreferrer">
                  Consulter le document joint
                </a>
              ) : null}
              {open ? (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                  <form action={awardBid}>
                    <input type="hidden" name="bidId" value={bid.id} />
                    <SubmitButton variant="btn btn-green btn-small">Retenir cette offre</SubmitButton>
                  </form>
                  {bid.status === "soumise" ? (
                    <form action={setBidStatus}>
                      <input type="hidden" name="bidId" value={bid.id} />
                      <input type="hidden" name="status" value="en_etude" />
                      <SubmitButton variant="btn btn-ghost btn-small">Mettre en étude</SubmitButton>
                    </form>
                  ) : null}
                  <form action={setBidStatus}>
                    <input type="hidden" name="bidId" value={bid.id} />
                    <input type="hidden" name="status" value="refusee" />
                    <SubmitButton variant="btn btn-ghost btn-small">Refuser</SubmitButton>
                  </form>
                </div>
              ) : null}
              {bid.id === awardedBidId ? (
                <p className="mt-3 text-sm font-semibold text-leaf">
                  Marché attribué à ce prestataire.{" "}
                  <Link className="underline" href="/marches/mon-espace">
                    Suivre et évaluer
                  </Link>
                </p>
              ) : null}
            </article>
          );
        })
      )}
    </section>
  );
}
