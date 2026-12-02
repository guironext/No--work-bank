import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Génération du CV au format PDF, sans dépendance externe.
 * Mise en page simple, en une colonne, avec les polices standard Helvetica
 * (le texte reste sélectionnable et lisible par les logiciels de recrutement).
 */

type Rgb = readonly [number, number, number];

const NAVY: Rgb = [0.031, 0.208, 0.435];
const GREEN: Rgb = [0.047, 0.478, 0.231];
const INK: Rgb = [0.12, 0.14, 0.18];
const MUTED: Rgb = [0.4, 0.44, 0.5];
const LIGHT: Rgb = [0.86, 0.88, 0.9];
const WHITE: Rgb = [1, 1, 1];

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 42;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM = 54;
const BAND_H = 104;

type FontKey = "F1" | "F2";

// Largeurs Helvetica (1/1000 em) des caractères ASCII 32 à 126.
const HELVETICA = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556,
  556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const HELVETICA_BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611,
  611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

// Caractères Unicode hors Latin-1 présents dans l'encodage WinAnsi (cp1252).
const CP1252: Record<number, number> = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88,
  0x2030: 0x89, 0x0160: 0x8a, 0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93,
  0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b,
  0x0153: 0x9c, 0x017e: 0x9e, 0x0178: 0x9f,
};

/** Convertit un texte en chaîne dont chaque caractère est un octet WinAnsi. */
function toWinAnsi(value: string) {
  let out = "";
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0x3f;
    if (code === 0x09 || code === 0x202f || code === 0xa0 || code === 0x2009) out += " ";
    else if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa1 && code <= 0xff)) out += char;
    else if (CP1252[code]) out += String.fromCharCode(CP1252[code]);
    else if (code === 0x0a || code === 0x0d) out += "\n";
    else if (code < 0x20 || code === 0x7f || code === 0x200b) continue;
    else out += "?";
  }
  return out;
}

function charWidth(code: number, font: FontKey) {
  const table = font === "F2" ? HELVETICA_BOLD : HELVETICA;
  if (code >= 32 && code <= 126) return table[code - 32];
  if (code === 0x85 || code === 0x97) return 1000;
  if (code === 0x92 || code === 0x91) return font === "F2" ? 278 : 222;
  if (code === 0x93 || code === 0x94) return font === "F2" ? 500 : 333;
  if (code === 0x95) return 350;
  if (code === 0x9c) return 944;
  if (code === 0xb7) return 278;
  const base = String.fromCharCode(code).normalize("NFD")[0];
  const baseCode = base ? base.charCodeAt(0) : 0;
  if (baseCode >= 32 && baseCode <= 126) return table[baseCode - 32];
  return 556;
}

function textWidth(value: string, font: FontKey, size: number) {
  let total = 0;
  for (let index = 0; index < value.length; index += 1) total += charWidth(value.charCodeAt(index), font);
  return (total * size) / 1000;
}

function escapePdf(value: string) {
  return value.replace(/[\\()]/g, (match) => `\\${match}`);
}

function num(value: number) {
  return Number.isFinite(value) ? value.toFixed(2) : "0";
}

function color(rgb: Rgb) {
  return `${rgb.map((part) => part.toFixed(3)).join(" ")} rg`;
}

/** Coupe un texte en lignes qui tiennent dans la largeur donnée. */
function wrap(value: string, font: FontKey, size: number, width: number) {
  const lines: string[] = [];
  for (const paragraph of value.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ").filter(Boolean)) {
      let chunk = word;
      // Mot plus long qu'une ligne : coupure forcée.
      while (textWidth(chunk, font, size) > width) {
        let cut = chunk.length - 1;
        while (cut > 1 && textWidth(chunk.slice(0, cut), font, size) > width) cut -= 1;
        if (line) {
          lines.push(line);
          line = "";
        }
        lines.push(chunk.slice(0, cut));
        chunk = chunk.slice(cut);
      }
      const candidate = line ? `${line} ${chunk}` : chunk;
      if (line && textWidth(candidate, font, size) > width) {
        lines.push(line);
        line = chunk;
      } else {
        line = candidate;
      }
    }
    lines.push(line);
  }
  return lines;
}

export type PdfPhoto = { data: Buffer; width: number; height: number; colorSpace: "DeviceRGB" | "DeviceGray" };

function jpegInfo(buffer: Buffer): PdfPhoto | null {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  let index = 2;
  while (index + 9 < buffer.length) {
    if (buffer[index] !== 0xff) {
      index += 1;
      continue;
    }
    const marker = buffer[index + 1];
    if (marker === 0xff) {
      index += 1;
      continue;
    }
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const precision = buffer[index + 4];
      const height = buffer.readUInt16BE(index + 5);
      const width = buffer.readUInt16BE(index + 7);
      const components = buffer[index + 9];
      if (precision !== 8 || !width || !height) return null;
      if (components === 3) return { data: buffer, width, height, colorSpace: "DeviceRGB" };
      if (components === 1) return { data: buffer, width, height, colorSpace: "DeviceGray" };
      return null;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      index += 2;
      continue;
    }
    index += 2 + buffer.readUInt16BE(index + 2);
  }
  return null;
}

const MAX_PHOTO_BYTES = 6 * 1024 * 1024;

/**
 * Charge la photo du profil. Seuls les JPEG sont intégrés : les autres formats
 * (PNG, WEBP) sont ignorés et le CV est alors généré sans photo.
 */
export async function loadPdfPhoto(url: string | null | undefined): Promise<PdfPhoto | null> {
  if (!url) return null;
  try {
    let data: Buffer | null = null;
    if (url.startsWith("/uploads/photos/")) {
      const root = path.resolve(process.cwd(), "public", "uploads", "photos");
      const target = path.resolve(process.cwd(), "public", url.slice(1));
      if (!target.startsWith(`${root}${path.sep}`)) return null;
      data = await readFile(target);
    } else if (URL.canParse(url)) {
      const remote = new URL(url);
      if (remote.protocol !== "https:" || !remote.hostname.endsWith(".public.blob.vercel-storage.com")) return null;
      const response = await fetch(remote, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) return null;
      data = Buffer.from(await response.arrayBuffer());
    }
    if (!data || data.length > MAX_PHOTO_BYTES) return null;
    return jpegInfo(data);
  } catch (error) {
    console.error("Photo du CV indisponible.", error instanceof Error ? error.message : error);
    return null;
  }
}

export type CvPdfInput = {
  member: {
    firstName: string;
    lastName: string;
    headline?: string | null;
    domain?: string | null;
    bio?: string | null;
    city?: string | null;
    countryCode?: string | null;
    availability?: string | null;
    jobType?: string | null;
    phone?: string | null;
    email?: string | null;
    professionalId: string;
  };
  skills: { name: string; level: number }[];
  educations: { title: string; institution: string; year: string | null; kind?: string | null }[];
  experiences: {
    title: string;
    organization: string;
    startDate: string | null;
    endDate: string | null;
    current: boolean;
    description: string | null;
  }[];
  portfolio: { title: string; description: string | null; url: string | null }[];
  references: { name: string; role: string | null; organization: string | null }[];
  showContacts: boolean;
  photo?: PdfPhoto | null;
};

class Layout {
  pages: string[][] = [];
  y = 0;
  private ops: string[] = [];

  constructor() {
    this.newPage(true);
  }

  private newPage(first = false) {
    this.ops = [];
    this.pages.push(this.ops);
    this.y = first ? PAGE_H - BAND_H - 18 : PAGE_H - MARGIN;
  }

  ensure(height: number) {
    if (this.y - height < BOTTOM) this.newPage();
  }

  raw(operation: string) {
    this.ops.push(operation);
  }

  text(value: string, x: number, baseline: number, font: FontKey, size: number, rgb: Rgb, spacing = 0) {
    this.ops.push(
      `BT /${font} ${num(size)} Tf ${color(rgb)} ${num(spacing)} Tc ${num(x)} ${num(baseline)} Td (${escapePdf(value)}) Tj ET`,
    );
  }

  paragraph(
    value: string,
    options: { font?: FontKey; size?: number; rgb?: Rgb; indent?: number; leading?: number; after?: number } = {},
  ) {
    const { font = "F1", size = 10, rgb = INK, indent = 0, leading = size * 1.45, after = 0 } = options;
    for (const line of wrap(toWinAnsi(value), font, size, CONTENT_W - indent)) {
      this.ensure(leading);
      this.y -= leading;
      if (line) this.text(line, MARGIN + indent, this.y + leading * 0.25, font, size, rgb);
    }
    this.y -= after;
  }

  heading(title: string) {
    this.ensure(52);
    this.y -= 20;
    this.text(toWinAnsi(title).toUpperCase(), MARGIN, this.y, "F2", 9.5, GREEN, 0.8);
    this.raw(`${LIGHT.map((part) => part.toFixed(3)).join(" ")} rg ${num(MARGIN)} ${num(this.y - 5)} ${num(CONTENT_W)} 0.8 re f`);
    this.y -= 8;
  }

  /** Disque de la photo, rogné au centre pour garder les proportions. */
  photo(photo: PdfPhoto, cx: number, cy: number, diameter: number) {
    const r = diameter / 2;
    const k = r * 0.5523;
    const scale = diameter / Math.min(photo.width, photo.height);
    const w = photo.width * scale;
    const h = photo.height * scale;
    this.raw(
      [
        "q",
        `${num(cx + r)} ${num(cy)} m`,
        `${num(cx + r)} ${num(cy + k)} ${num(cx + k)} ${num(cy + r)} ${num(cx)} ${num(cy + r)} c`,
        `${num(cx - k)} ${num(cy + r)} ${num(cx - r)} ${num(cy + k)} ${num(cx - r)} ${num(cy)} c`,
        `${num(cx - r)} ${num(cy - k)} ${num(cx - k)} ${num(cy - r)} ${num(cx)} ${num(cy - r)} c`,
        `${num(cx + k)} ${num(cy - r)} ${num(cx + r)} ${num(cy - k)} ${num(cx + r)} ${num(cy)} c`,
        "h W n",
        `${num(w)} 0 0 ${num(h)} ${num(cx - w / 2)} ${num(cy - h / 2)} cm`,
        "/Im1 Do",
        "Q",
      ].join("\n"),
    );
  }
}

function joinParts(parts: (string | null | undefined)[], separator = " · ") {
  return parts.map((part) => part?.trim()).filter(Boolean).join(separator);
}

export function buildCvPdf(input: CvPdfInput) {
  const { member, skills, educations, experiences, portfolio, references, showContacts } = input;
  const photo = input.photo ?? null;
  const layout = new Layout();

  // Bandeau d'identité.
  layout.raw(`${color(NAVY)} 0 ${num(PAGE_H - BAND_H)} ${num(PAGE_W)} ${num(BAND_H)} re f`);
  const textX = MARGIN + (photo ? 82 : 0);
  if (photo) layout.photo(photo, MARGIN + 30, PAGE_H - BAND_H / 2, 64);
  const fullName = toWinAnsi(`${member.firstName} ${member.lastName}`.trim());
  const nameLines = wrap(fullName, "F2", 22, PAGE_W - textX - MARGIN);
  layout.text(nameLines[0] ?? "", textX, PAGE_H - 46, "F2", 22, WHITE);
  const subtitle = toWinAnsi(member.headline || member.domain || "Profil professionnel");
  layout.text(wrap(subtitle, "F1", 11, PAGE_W - textX - MARGIN)[0] ?? "", textX, PAGE_H - 66, "F1", 11, [0.85, 0.89, 0.95]);

  // Repères et coordonnées.
  const place = joinParts([member.city, member.countryCode]);
  const lines = [
    joinParts([place, member.availability, member.jobType]),
    showContacts ? joinParts([member.phone, member.email]) : "Coordonnées visibles après candidature ou autorisation.",
  ].filter(Boolean);
  for (const line of lines) layout.paragraph(line, { size: 9.5, rgb: MUTED });

  if (member.bio?.trim()) {
    layout.heading("Profil");
    layout.paragraph(member.bio.trim(), { size: 10, leading: 14.5 });
  }

  layout.heading("Expériences");
  if (experiences.length === 0) layout.paragraph("Aucune expérience renseignée.", { rgb: MUTED });
  for (const item of experiences) {
    layout.ensure(46);
    layout.paragraph(item.title, { font: "F2", size: 10.5, rgb: NAVY });
    layout.paragraph(
      `${item.organization} · ${item.startDate || "—"} — ${item.current ? "Aujourd'hui" : item.endDate || "—"}`,
      { size: 9.5, rgb: MUTED },
    );
    if (item.description?.trim()) layout.paragraph(item.description.trim(), { size: 9.5, leading: 13.5 });
    layout.y -= 6;
  }

  const degrees = educations.filter((item) => item.kind !== "certificat");
  const certificates = educations.filter((item) => item.kind === "certificat");
  const educationLine = (item: (typeof educations)[number]) =>
    `${item.title} — ${item.institution}${item.year ? ` (${item.year})` : ""}`;

  layout.heading("Diplômes");
  if (degrees.length === 0) layout.paragraph("Aucun diplôme renseigné.", { rgb: MUTED });
  for (const item of degrees) layout.paragraph(educationLine(item), { size: 10, after: 2 });

  if (certificates.length > 0) {
    layout.heading("Certificats");
    for (const item of certificates) layout.paragraph(educationLine(item), { size: 10, after: 2 });
  }

  if (skills.length > 0) {
    layout.heading("Compétences");
    layout.paragraph(skills.map((skill) => `${skill.name} (${skill.level}/5)`).join(" · "), {
      size: 10,
      leading: 15,
    });
  }

  if (portfolio.length > 0) {
    layout.heading("Portfolio");
    for (const item of portfolio) {
      layout.ensure(30);
      layout.paragraph(item.title, { font: "F2", size: 10, rgb: NAVY });
      if (item.description?.trim()) layout.paragraph(item.description.trim(), { size: 9.5, leading: 13.5 });
      if (item.url?.trim()) layout.paragraph(item.url.trim(), { size: 9, rgb: MUTED });
      layout.y -= 4;
    }
  }

  if (references.length > 0) {
    layout.heading("Références");
    for (const item of references) {
      layout.paragraph(item.name, { font: "F2", size: 10, rgb: NAVY });
      const detail = joinParts([item.role, item.organization]);
      if (detail) layout.paragraph(detail, { size: 9.5, rgb: MUTED });
      layout.y -= 4;
    }
  }

  // Pieds de page, une fois le nombre de pages connu.
  const total = layout.pages.length;
  const footerLeft = toWinAnsi(`NOÉ WORK BANK · Identifiant ${member.professionalId}`);
  layout.pages.forEach((ops, index) => {
    const label = `Page ${index + 1}/${total}`;
    ops.push(
      `BT /F1 8 Tf ${color(MUTED)} 0 Tc ${num(MARGIN)} 26 Td (${escapePdf(footerLeft)}) Tj ET`,
      `BT /F1 8 Tf ${color(MUTED)} 0 Tc ${num(PAGE_W - MARGIN - textWidth(label, "F1", 8))} 26 Td (${label}) Tj ET`,
    );
  });

  return assemble(layout.pages, photo, toWinAnsi(`CV ${member.firstName} ${member.lastName}`.trim()));
}

function assemble(pages: string[][], photo: PdfPhoto | null, title: string) {
  const objects = new Map<number, Buffer>();
  const fontRegular = 3;
  const fontBold = 4;
  const imageId = photo ? 5 : null;
  const firstPageObject = photo ? 6 : 5;
  const pageIds = pages.map((_, index) => firstPageObject + index * 2 + 1);
  const infoId = firstPageObject + pages.length * 2;

  const text = (value: string) => Buffer.from(value, "latin1");

  objects.set(1, text("<< /Type /Catalog /Pages 2 0 R >>"));
  objects.set(2, text(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`));
  objects.set(fontRegular, text("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"));
  objects.set(fontBold, text("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"));
  if (photo && imageId) {
    objects.set(
      imageId,
      Buffer.concat([
        text(
          `<< /Type /XObject /Subtype /Image /Width ${photo.width} /Height ${photo.height} /ColorSpace /${photo.colorSpace} /BitsPerComponent 8 /Filter /DCTDecode /Length ${photo.data.length} >>\nstream\n`,
        ),
        photo.data,
        text("\nendstream"),
      ]),
    );
  }

  const resources = `<< /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >>${imageId ? ` /XObject << /Im1 ${imageId} 0 R >>` : ""} >>`;
  pages.forEach((ops, index) => {
    const contentId = firstPageObject + index * 2;
    const stream = text(ops.join("\n"));
    objects.set(
      contentId,
      Buffer.concat([text(`<< /Length ${stream.length} >>\nstream\n`), stream, text("\nendstream")]),
    );
    objects.set(
      contentId + 1,
      text(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(PAGE_W)} ${num(PAGE_H)}] /Resources ${resources} /Contents ${contentId} 0 R >>`,
      ),
    );
  });
  objects.set(infoId, text(`<< /Title (${escapePdf(title)}) /Producer (NOÉ WORK BANK) >>`));

  const parts: Buffer[] = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  const offsets: number[] = [];
  let position = parts[0].length;
  for (let id = 1; id <= infoId; id += 1) {
    const body = objects.get(id);
    if (!body) throw new Error(`Objet PDF manquant : ${id}`);
    offsets[id] = position;
    const chunk = Buffer.concat([text(`${id} 0 obj\n`), body, text("\nendobj\n")]);
    parts.push(chunk);
    position += chunk.length;
  }
  const xref = [`xref\n0 ${infoId + 1}\n`, "0000000000 65535 f \n"];
  for (let id = 1; id <= infoId; id += 1) xref.push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  xref.push(`trailer\n<< /Size ${infoId + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${position}\n%%EOF\n`);
  parts.push(text(xref.join("")));
  return Buffer.concat(parts);
}
