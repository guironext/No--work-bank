export function AdminEmploymentValidation({
  initiallyValidated,
}: {
  id: string;
  title: string;
  initiallyValidated: boolean;
}) {
  return (
    <footer className="mt-4 border-t border-line/80 pt-4">
      <p className={`text-sm font-bold ${initiallyValidated ? "text-leaf" : "text-[#82570d]"}`}>
        {initiallyValidated ? "Validée par son manager" : "En attente du manager"}
      </p>
      <p className="mt-0.5 text-xs text-ink/55">
        {initiallyValidated
          ? "Le manager qui a créé cette offre l’a validée. Elle est publiée."
          : "Seul le manager qui a créé cette offre peut la valider."}
      </p>
    </footer>
  );
}
