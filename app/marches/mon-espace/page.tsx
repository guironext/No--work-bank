import Link from "next/link";
import { gateReason, MarketGate } from "@/components/market-gate";
import { BidBadge, KindBadge, MarketHero, MarketTabs, StatusBadge } from "@/components/market-ui";
import { PublicFrame } from "@/components/public-frame";
import { SubmitButton } from "@/components/submit";
import { Flash } from "@/components/ui";
import { SECTORS } from "@/lib/constants";
import { one } from "@/lib/http";
import { closeMarket, removeProvider, reviewProvider, saveProvider, setProgress, withdrawBid } from "@/lib/market-actions";
import { formatDate, formatMoney, PROGRESS_LABELS, type MarketKindValue } from "@/lib/market-constants";
import {
  displayName,
  getMyProvider,
  listAwardedByOwner,
  listMyBids,
  listMyMarkets,
  listWonMarkets,
} from "@/lib/markets";
import { getMember } from "@/lib/member";

export const instant = false;
export const metadata = { title: "Mon espace marchés" };

export default async function MarketSpacePage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const member = await getMember();
  const reason = gateReason(member);

  return (
    <PublicFrame>
      <Flash error={one(sp.erreur)} ok={one(sp.ok)} />
      <MarketHero
        title="Mon espace marchés"
        text="Suivez vos publications, vos soumissions, les marchés obtenus et vos évaluations."
      />
      <MarketTabs current="espace" />
      {reason || !member ? <MarketGate reason={reason} next="/marches/mon-espace" /> : <SpaceContent memberId={member.id} />}
    </PublicFrame>
  );
}

async function SpaceContent({ memberId }: { memberId: string }) {
  const [markets, bids, won, awarded, provider] = await Promise.all([
    listMyMarkets(memberId),
    listMyBids(memberId),
    listWonMarkets(memberId),
    listAwardedByOwner(memberId),
    getMyProvider(memberId),
  ]);

  return (
    <div className="grid gap-8">
      <Section
        id="publications"
        kicker="Donneur d’ordre"
        title="Mes publications"
        action={
          <Link className="btn btn-green btn-small" href="/marches/publier">
            Publier un marché
          </Link>
        }
      >
        {markets.length === 0 ? (
          <Placeholder text="Vous n’avez encore publié aucun marché." />
        ) : (
          markets.map((market) => (
            <article key={market.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <KindBadge kind={market.kind as MarketKindValue} />
                  <StatusBadge status={market.status} deadline={market.deadline} />
                  {market.hiddenAt ? <span className="chip">Masqué par la modération</span> : null}
                </div>
                <Link className="mt-2 block font-bold break-words text-navy hover:text-blue" href={`/marches/${market.id}`}>
                  {market.title}
                </Link>
                <p className="text-xs text-ink/55">
                  {market._count.bids} {market._count.bids === 1 ? "réponse" : "réponses"}
                </p>
              </div>
              <div className="flex gap-2">
                <Link className="btn btn-ghost btn-small" href={`/marches/${market.id}`}>
                  Gérer les réponses
                </Link>
                {market.status === "ouvert" ? (
                  <form action={closeMarket}>
                    <input type="hidden" name="marketId" value={market.id} />
                    <SubmitButton variant="btn btn-ghost btn-small">Clore</SubmitButton>
                  </form>
                ) : null}
              </div>
            </article>
          ))
        )}
      </Section>

      <Section id="soumissions" kicker="Prestataire" title="Mes soumissions">
        {bids.length === 0 ? (
          <Placeholder text="Vous n’avez encore répondu à aucun marché.">
            <Link className="btn btn-small mt-3" href="/marches">
              Parcourir les marchés
            </Link>
          </Placeholder>
        ) : (
          bids.map((bid) => (
            <article key={bid.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <BidBadge status={bid.status} />
                  <StatusBadge status={bid.market.status} />
                </div>
                <Link className="mt-2 block font-bold break-words text-navy hover:text-blue" href={`/marches/${bid.market.id}`}>
                  {bid.market.title}
                </Link>
                <p className="text-xs text-ink/55">
                  {displayName(bid.market.owner)}
                  {bid.amount ? ` · ${formatMoney(bid.amount, bid.currency)}` : ""} · mis à jour le {formatDate(bid.updatedAt)}
                </p>
              </div>
              {bid.status === "soumise" || bid.status === "en_etude" ? (
                <form action={withdrawBid}>
                  <input type="hidden" name="bidId" value={bid.id} />
                  <SubmitButton variant="btn btn-ghost btn-small">Retirer</SubmitButton>
                </form>
              ) : null}
            </article>
          ))
        )}
      </Section>

      <Section id="obtenus" kicker="Exécution" title="Marchés obtenus">
        {won.length === 0 ? (
          <Placeholder text="Les marchés dont votre offre est retenue apparaîtront ici." />
        ) : (
          won.map((bid) => (
            <article key={bid.id} className="card grid gap-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link className="font-bold break-words text-navy hover:text-blue" href={`/marches/${bid.market.id}`}>
                    {bid.market.title}
                  </Link>
                  <p className="text-xs text-ink/55">
                    Client : {displayName(bid.market.owner)}
                    {bid.market.awardedAt ? ` · attribué le ${formatDate(bid.market.awardedAt)}` : ""}
                  </p>
                </div>
                <span className="chip chip-green">{PROGRESS_LABELS[bid.progress]}</span>
              </div>
              {bid.progress === "en_cours" ? (
                <form action={setProgress}>
                  <input type="hidden" name="bidId" value={bid.id} />
                  <input type="hidden" name="progress" value="livre" />
                  <SubmitButton variant="btn btn-small">Marquer comme livré</SubmitButton>
                </form>
              ) : null}
              {bid.review ? (
                <p className="rounded-xl bg-paper px-3 py-2 text-sm">
                  <strong className="text-navy">Évaluation reçue : {bid.review.rating}/5</strong>
                  {bid.review.comment ? <span className="text-ink/70"> — {bid.review.comment}</span> : null}
                </p>
              ) : null}
            </article>
          ))
        )}
      </Section>

      <Section id="evaluations" kicker="Qualité" title="Suivre et évaluer mes prestataires">
        {awarded.length === 0 ? (
          <Placeholder text="Attribuez un marché pour suivre son exécution et évaluer le prestataire." />
        ) : (
          awarded.map((bid) => (
            <article key={bid.id} className="card grid gap-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link className="font-bold break-words text-navy hover:text-blue" href={`/marches/${bid.market.id}`}>
                    {bid.market.title}
                  </Link>
                  <p className="text-xs text-ink/55">Prestataire : {displayName(bid.bidder)}</p>
                </div>
                <span className="chip chip-green">{PROGRESS_LABELS[bid.progress]}</span>
              </div>
              {bid.progress !== "termine" ? (
                <form action={setProgress}>
                  <input type="hidden" name="bidId" value={bid.id} />
                  <input type="hidden" name="progress" value="termine" />
                  <SubmitButton variant="btn btn-ghost btn-small">Confirmer la fin du marché</SubmitButton>
                </form>
              ) : null}
              <form action={reviewProvider} className="grid gap-3 rounded-xl bg-paper p-3 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-end">
                <input type="hidden" name="bidId" value={bid.id} />
                <label className="field">
                  <span>Note</span>
                  <select name="rating" defaultValue={bid.review?.rating ?? 5} required>
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {"★".repeat(value)} {value}/5
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Commentaire</span>
                  <input name="comment" maxLength={1000} defaultValue={bid.review?.comment ?? ""} placeholder="Qualité, délais, communication…" />
                </label>
                <SubmitButton variant="btn btn-small">{bid.review ? "Modifier" : "Évaluer"}</SubmitButton>
              </form>
            </article>
          ))
        )}
      </Section>

      <Section id="fiche" kicker="Visibilité" title="Ma fiche fournisseur / sous-traitant">
        <form action={saveProvider} className="card grid gap-4 p-5">
          <p className="text-sm leading-6 text-ink/70">
            Cette fiche est publique : elle permet aux donneurs d’ordre de vous trouver dans la recherche de fournisseurs et de sous-traitants.
          </p>
          <label className="field">
            <span>Nom de la structure</span>
            <input name="name" required maxLength={120} defaultValue={provider?.name ?? ""} />
          </label>
          <div className="flex flex-wrap gap-4 text-sm font-semibold text-navy">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isSupplier" defaultChecked={provider?.isSupplier ?? false} /> Fournisseur
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isSubcontractor" defaultChecked={provider?.isSubcontractor ?? false} /> Sous-traitant
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="field">
              <span>Secteur</span>
              <select name="sector" defaultValue={provider?.sector ?? ""}>
                <option value="">Non précisé</option>
                {SECTORS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Ville</span>
              <input name="city" maxLength={80} defaultValue={provider?.city ?? ""} />
            </label>
            <label className="field">
              <span>Contact public</span>
              <input name="contact" maxLength={200} defaultValue={provider?.contact ?? ""} placeholder="email ou téléphone" />
            </label>
          </div>
          <label className="field">
            <span>Présentation de votre activité</span>
            <textarea name="description" required minLength={20} maxLength={2000} defaultValue={provider?.description ?? ""} />
          </label>
          <div className="flex flex-wrap gap-2">
            <SubmitButton variant="btn btn-green">{provider ? "Mettre à jour ma fiche" : "Référencer ma structure"}</SubmitButton>
          </div>
        </form>
        {provider ? (
          <form action={removeProvider}>
            <SubmitButton variant="btn btn-ghost btn-small">Retirer ma fiche de l’annuaire</SubmitButton>
          </form>
        ) : null}
      </Section>
    </div>
  );
}

function Section({
  id,
  kicker,
  title,
  action,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid scroll-mt-24 gap-3">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-green uppercase">{kicker}</p>
          <h2 id={`${id}-title`} className="mt-1 text-xl font-bold text-navy sm:text-2xl">
            {title}
          </h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function Placeholder({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="card px-5 py-8 text-center text-sm text-ink/65">
      {text}
      {children ? <div>{children}</div> : null}
    </div>
  );
}
