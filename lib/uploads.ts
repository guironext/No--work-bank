import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

const TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MANAGER_EXAM_TYPES: Record<string, string> = {
  ...TYPES,
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

const MAX_BYTES = 6 * 1024 * 1024;

/**
 * Vercel Blob dès qu'il est disponible (production, ou jeton présent en local). Local et production
 * partagent la même base : une image écrite dans `public/uploads` n'existerait pas sur Vercel.
 */
const blobEnabled = () => Boolean(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN);

async function storeUpload(key: string, file: File) {
  if (blobEnabled()) {
    const blob = await put(key, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    });
    return blob.url;
  }

  const target = path.join(process.cwd(), "public", key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await file.arrayBuffer()));
  return `/${key}`;
}

async function removeUpload(url: string | null, prefix: string, localRoot: string) {
  if (!url) return;

  if (url.startsWith("/")) {
    if (!url.startsWith(prefix)) return;
    const root = path.resolve(process.cwd(), "public", localRoot);
    const target = path.resolve(process.cwd(), "public", url.slice(1));
    if (target === root || !target.startsWith(`${root}${path.sep}`)) return;

    try {
      await unlink(target);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    return;
  }

  if (!URL.canParse(url)) return;
  const blobUrl = new URL(url);
  if (
    blobUrl.protocol === "https:" &&
    blobUrl.hostname.endsWith(".public.blob.vercel-storage.com") &&
    blobUrl.pathname.startsWith(prefix)
  ) {
    await del(url);
  }
}

export async function storeCvDocument(memberId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: "" };
  if (entry.size > MAX_BYTES) return { error: "Le document dépasse 6 Mo." };
  const extension = TYPES[entry.type];
  if (!extension) return { error: "Joignez un PDF, JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return { error: "Envoi refusé." };

  const key = `uploads/cv/${memberId}/${randomUUID()}.${extension}`;
  return { url: await storeUpload(key, entry) };
}

export async function removeCvDocument(memberId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return;
  const prefix = `/uploads/cv/${memberId}/`;
  await removeUpload(url, prefix, `uploads/cv/${memberId}`);
}

export async function storeManagerExamDocument(managerId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: null, name: null };
  if (entry.size > MAX_BYTES) return { error: "Le document dépasse 6 Mo." };
  const extension = MANAGER_EXAM_TYPES[entry.type];
  if (!extension) return { error: "Joignez un PDF, un fichier Word, JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return { error: "Envoi refusé." };

  const key = `uploads/manager-examens/${managerId}/${randomUUID()}.${extension}`;
  const url = await storeUpload(key, entry);
  const name = entry.name.replace(/[\\/\0-\x1f\x7f]/g, "_").trim().slice(0, 180) || `document.${extension}`;
  return { url, name };
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function storeMemberPhoto(memberId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: null };
  if (entry.size > MAX_BYTES) return { error: "La photo dépasse 6 Mo." };
  const extension = IMAGE_TYPES[entry.type];
  if (!extension) return { error: "Utilisez une photo JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return { error: "Envoi refusé." };

  const key = `uploads/photos/${memberId}/${randomUUID()}.${extension}`;
  return { url: await storeUpload(key, entry) };
}

export async function removeMemberPhoto(memberId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return;
  const prefix = `/uploads/photos/${memberId}/`;
  await removeUpload(url, prefix, `uploads/photos/${memberId}`);
}

export async function storeOpportunityImage(managerId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: null };
  if (entry.size > MAX_BYTES) return { error: "L’image dépasse 6 Mo." };
  const extension = IMAGE_TYPES[entry.type];
  if (!extension) return { error: "Utilisez une image JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return { error: "Envoi refusé." };

  const key = `uploads/opportunites/${managerId}/${randomUUID()}.${extension}`;
  return { url: await storeUpload(key, entry) };
}

export async function removeOpportunityImage(managerId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return;
  const prefix = `/uploads/opportunites/${managerId}/`;
  await removeUpload(url, prefix, `uploads/opportunites/${managerId}`);
}

export async function storeTrainingImage(managerId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: null };
  if (entry.size > MAX_BYTES) return { error: "L’image dépasse 6 Mo." };
  const extension = IMAGE_TYPES[entry.type];
  if (!extension) return { error: "Utilisez une image JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return { error: "Envoi refusé." };

  const key = `uploads/formations/${managerId}/${randomUUID()}.${extension}`;
  return { url: await storeUpload(key, entry) };
}

export async function removeTrainingImage(managerId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return;
  const prefix = `/uploads/formations/${managerId}/`;
  await removeUpload(url, prefix, `uploads/formations/${managerId}`);
}

export async function storeExamConcoursImage(managerId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: null };
  if (entry.size > MAX_BYTES) return { error: "L’image dépasse 6 Mo." };
  const extension = IMAGE_TYPES[entry.type];
  if (!extension) return { error: "Utilisez une image JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return { error: "Envoi refusé." };

  const key = `uploads/examens-concours/${managerId}/${randomUUID()}.${extension}`;
  return { url: await storeUpload(key, entry) };
}

export async function removeExamConcoursImage(managerId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return;
  const prefix = `/uploads/examens-concours/${managerId}/`;
  await removeUpload(url, prefix, `uploads/examens-concours/${managerId}`);
}

export async function storeOnlineEmploymentImage(managerId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: null };
  if (entry.size > MAX_BYTES) return { error: "L’image dépasse 6 Mo." };
  const extension = IMAGE_TYPES[entry.type];
  if (!extension) return { error: "Utilisez une image JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return { error: "Envoi refusé." };

  const key = `uploads/emplois-en-ligne/${managerId}/${randomUUID()}.${extension}`;
  return { url: await storeUpload(key, entry) };
}

export async function removeOnlineEmploymentImage(managerId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return;
  const prefix = `/uploads/emplois-en-ligne/${managerId}/`;
  await removeUpload(url, prefix, `uploads/emplois-en-ligne/${managerId}`);
}

export async function storeCompanyListingImage(managerId: string, entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || entry.size === 0) return { url: null };
  if (entry.size > MAX_BYTES) return { error: "L’image dépasse 6 Mo." };
  const extension = IMAGE_TYPES[entry.type];
  if (!extension) return { error: "Utilisez une image JPG, PNG ou WEBP." };
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return { error: "Envoi refusé." };

  const key = `uploads/entreprises/${managerId}/${randomUUID()}.${extension}`;
  return { url: await storeUpload(key, entry) };
}

export async function removeCompanyListingImage(managerId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return;
  const prefix = `/uploads/entreprises/${managerId}/`;
  await removeUpload(url, prefix, `uploads/entreprises/${managerId}`);
}

export async function removeManagerExamDocument(managerId: string, url: string | null) {
  if (!/^[0-9a-f-]{36}$/i.test(managerId)) return;
  const prefix = `/uploads/manager-examens/${managerId}/`;
  await removeUpload(url, prefix, `uploads/manager-examens/${managerId}`);
}
