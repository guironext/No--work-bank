/**
 * Envoie sur Vercel Blob les fichiers enregistrés en local (`/uploads/...`) et remplace leur
 * adresse en base par l'URL Blob, pour qu'ils s'affichent aussi sur Vercel.
 *
 *   npm run uploads:to-blob           essai à blanc : liste ce qui serait migré
 *   npm run uploads:to-blob -- --apply  envoie les fichiers et met la base à jour
 *
 * Nécessite BLOB_READ_WRITE_TOKEN dans .env.local pour --apply.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { Pool } from "pg";
import { normalizePostgresSslMode } from "./connection";

// Liste fermée : les noms de tables et de colonnes ne viennent jamais d'une saisie.
const TARGETS = [
  ["opportunities", "image_url"],
  ["manager_trainings", "image_url"],
  ["manager_exam_concours", "image_url"],
  ["manager_exam_concours", "document_url"],
  ["manager_online_employment_posts", "image_url"],
  ["manager_company_listings", "image_url"],
  ["members", "photo_url"],
  ["educations", "document_url"],
  ["market_bids", "document_url"],
] as const;

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const apply = process.argv.includes("--apply");
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL est absent. Ajoutez-le dans .env.local.");
if (apply && !process.env.BLOB_READ_WRITE_TOKEN) {
  throw new Error("BLOB_READ_WRITE_TOKEN est absent : créez un Blob store sur Vercel et copiez son jeton dans .env.local.");
}

const pool = new Pool({ connectionString: normalizePostgresSslMode(connectionString), max: 1 });
const publicRoot = path.resolve(process.cwd(), "public");

async function migrate() {
  let found = 0;
  let missing = 0;
  let moved = 0;

  for (const [table, column] of TARGETS) {
    const { rows } = await pool.query<{ id: string; url: string }>(
      `select id, ${column} as url from workbank.${table} where ${column} like '/uploads/%'`,
    );
    for (const row of rows) {
      found += 1;
      const file = path.resolve(publicRoot, row.url.slice(1));
      if (!file.startsWith(`${publicRoot}${path.sep}`)) continue;

      let data: Buffer;
      try {
        data = await readFile(file);
      } catch {
        missing += 1;
        console.log(`MANQUANT   ${table}.${column}  ${row.url}`);
        continue;
      }

      if (!apply) {
        console.log(`À MIGRER   ${table}.${column}  ${row.url}  (${Math.round(data.length / 1024)} Ko)`);
        continue;
      }

      const blob = await put(row.url.slice(1), data, {
        access: "public",
        addRandomSuffix: true,
        contentType: CONTENT_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
      });
      await pool.query(`update workbank.${table} set ${column} = $1 where id = $2 and ${column} = $3`, [
        blob.url,
        row.id,
        row.url,
      ]);
      moved += 1;
      console.log(`MIGRÉ      ${table}.${column}  ${row.url}  ->  ${blob.url}`);
    }
  }

  console.log(
    apply
      ? `\n${moved} fichier(s) migré(s), ${missing} introuvable(s) sur ce poste.`
      : `\n${found} fichier(s) en chemin local, dont ${missing} introuvable(s) sur ce poste. Relancez avec --apply pour migrer.`,
  );
}

migrate()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
