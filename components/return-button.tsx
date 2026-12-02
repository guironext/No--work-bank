"use client";

import { useRouter } from "next/navigation";

/**
 * Retour à la page précédente. Si la page a été ouverte directement (pas d'historique),
 * on redirige vers `fallbackHref`.
 */
export function ReturnButton({ fallbackHref, label = "Retour" }: { fallbackHref: string; label?: string }) {
  const router = useRouter();

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push(fallbackHref);
  }

  return (
    <button type="button" onClick={goBack} className="btn btn-ghost no-print inline-flex items-center gap-2">
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4">
        <path d="M16 10H4m5-5-5 5 5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </button>
  );
}
