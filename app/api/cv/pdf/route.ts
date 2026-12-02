import { buildCvPdf, loadPdfPhoto } from "@/lib/cv-pdf";
import { profileBundle } from "@/lib/data";
import { db } from "@/lib/db";
import { getMember } from "@/lib/member";

/**
 * CV du membre connecté au format PDF.
 * Par défaut le fichier est téléchargé ; avec `?mode=view` il s'ouvre dans le navigateur,
 * dont le lecteur PDF propose l'enregistrement et l'impression.
 */
export async function GET(request: Request) {
  const inline = new URL(request.url).searchParams.get("mode") === "view";
  const member = await getMember();
  if (!member) return new Response("Connexion requise.", { status: 401 });
  if (member.approvalStatus !== "approved") return new Response("Compte en attente de validation.", { status: 403 });

  try {
    const [bundle, photo] = await Promise.all([profileBundle(member.id), loadPdfPhoto(member.photoUrl)]);
    const pdf = buildCvPdf({ member, ...bundle, showContacts: true, photo });

    const slug = `${member.firstName}-${member.lastName}`
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const filename = `CV-${slug || "NOE"}.pdf`;

    // Un CV généré par un candidat entre dans la file de validation des managers.
    // Un échec d'enregistrement ne doit pas empêcher le téléchargement.
    if (member.role === "candidat") {
      await db.member
        .update({ where: { id: member.id }, data: { cvGeneratedAt: new Date() }, select: { id: true } })
        .catch((error) => console.error("Date de génération du CV non enregistrée.", error instanceof Error ? error.message : error));
    }

    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Génération du CV impossible.", error instanceof Error ? error.message : error);
    return new Response("Le CV n'a pas pu être généré. Réessayez.", { status: 500 });
  }
}
