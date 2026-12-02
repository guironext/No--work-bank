"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { createInvitation } from "@/lib/actions";

export type InvitationRoleOption = readonly [value: string, label: string];

export function InvitationDialog({
  className = "",
  roles,
}: {
  className?: string;
  /** Rôles que la personne connectée a le droit d'inviter. */
  roles: readonly InvitationRoleOption[];
}) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();
  const requestId = useRef(0);

  function close() {
    requestId.current += 1;
    setOpen(false);
    setLink("");
    setError("");
    setCopied(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    setLink("");
    const id = requestId.current;
    startTransition(async () => {
      const result = await createInvitation(formData);
      if (id !== requestId.current) return;
      if (result.error) {
        setError(result.error);
        return;
      }
      if (!result.path) {
        setError("Le lien d’invitation n’a pas pu être généré.");
        return;
      }
      setLink(new URL(result.path, window.location.origin).toString());
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setError("");
    } catch {
      setCopied(false);
      setError("La copie automatique a échoué. Sélectionnez le lien pour le copier manuellement.");
    }
  }

  return (
    <>
      <button type="button" className={`btn ${className}`} onClick={() => setOpen(true)}>
        Créer une invitation
      </button>
      {open
        ? createPortal(
        <div
          className="fixed inset-0 z-[80] grid place-items-end overflow-y-auto bg-navy/55 p-3 backdrop-blur-sm sm:place-items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="invitation-title"
            className="card max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto p-5 shadow-2xl sm:p-7"
          >
            <header className="mb-5 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.16em] text-green uppercase">Nouvel accès</p>
                <h2 id="invitation-title" className="display mt-1 text-3xl text-navy">
                  Créer une invitation
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  Le lien est valable 7 jours. Vous pourrez le copier et l’envoyer à la personne invitée.
                  Son compte sera activé après validation par l’administrateur.
                </p>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                className="grid size-11 shrink-0 place-items-center rounded-full text-2xl text-ink/55 hover:bg-paper hover:text-navy"
                onClick={close}
              >
                ×
              </button>
            </header>

            {link ? (
              <div className="grid gap-3">
                <label className="field">
                  <span>Lien d’invitation à partager</span>
                  <input
                    type="url"
                    readOnly
                    value={link}
                    onFocus={(event) => event.currentTarget.select()}
                  />
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" className="btn btn-green" onClick={copyLink}>
                    {copied ? "Lien copié" : "Copier le lien"}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setLink("")}>
                    Créer une autre
                  </button>
                </div>
              </div>
            ) : (
              <form className="grid gap-4" onSubmit={submit}>
                <label className="field">
                  <span>Adresse e-mail</span>
                  <input name="email" type="email" autoComplete="email" required maxLength={120} />
                </label>
                <label className="field">
                  <span>Rôle prévu</span>
                  <select name="role" required defaultValue={roles[0]?.[0]}>
                    {roles.map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
                <button type="submit" className="btn" disabled={pending}>
                  {pending ? "Génération…" : "Générer le lien"}
                </button>
              </form>
            )}

            {error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p> : null}
            <button type="button" className="btn btn-ghost mt-4 w-full" onClick={close}>
              Fermer
            </button>
          </section>
        </div>,
        document.body,
      )
        : null}
    </>
  );
}
