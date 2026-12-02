/** Affiché tout de suite pendant le chargement d'une page du manager. */
export default function ManagerLoading() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 pb-4 sm:gap-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div className="h-40 animate-pulse rounded-[1.5rem] bg-navy/10 sm:h-48 sm:rounded-[1.75rem]" />
      <div className="grid gap-3">
        <div className="h-20 animate-pulse rounded-2xl bg-navy/5" />
        <div className="h-20 animate-pulse rounded-2xl bg-navy/5" />
        <div className="h-20 animate-pulse rounded-2xl bg-navy/5" />
      </div>
    </div>
  );
}
