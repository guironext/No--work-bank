"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { unvalidateTalentCv, validateTalentCv } from "@/lib/actions";

export function ManagerTalentActions({
  id,
  name,
  initiallyValidated,
  shared = true,
}: {
  id: string;
  name: string;
  initiallyValidated: boolean;
  /** Le candidat autorise l'affichage de son CV ; sinon la validation ne le rend pas visible. */
  shared?: boolean;
}) {
  const [validated, setValidated] = useState(initiallyValidated);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function toggle() {
    setError("");
    startTransition(async () => {
      let result: Awaited<ReturnType<typeof validateTalentCv>>;
      try {
        result = validated ? await unvalidateTalentCv(id) : await validateTalentCv(id);
      } catch {
        setError("L’action a échoué. Rechargez la page et réessayez.");
        return;
      }
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setValidated(!validated);
      // La carte change de groupe (« À valider » ↔ « CV validés ») et les compteurs se mettent à jour.
      router.refresh();
    });
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <p role="status" aria-live="polite" className={`text-sm font-bold ${validated ? "text-leaf" : "text-[#82570d]"}`}>
          {validated ? (shared ? "Visible sur l’accueil" : "Validé") : "À valider"}
        </p>
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          aria-label={`${validated ? "Retirer de l’accueil le CV de" : "Valider le CV de"} ${name}`}
          className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green disabled:cursor-wait disabled:opacity-60 ${
            validated
              ? "border border-line bg-white text-ink/70 hover:border-red-300 hover:text-red-700"
              : "bg-green text-white hover:bg-leaf"
          }`}
        >
          {pending ? "…" : validated ? "Retirer" : "Valider"}
        </button>
      </div>
      {!shared ? (
        <p className="text-xs leading-5 text-ink/60">
          Le candidat n’a pas encore autorisé le partage : ce CV ne sera visible sur l’accueil qu’après son accord.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </p>
      ) : null}
    </div>
  );
}
