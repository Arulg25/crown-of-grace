import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";

// A Blob store connected in Vercel provides BLOB_STORE_ID (OIDC sign-in) and/or
// BLOB_READ_WRITE_TOKEN; the SDK accepts either.
export function hasBlobStore() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

// Running on your own computer without a Blob store: data is kept in
// .local-data/ and images in public/uploads/ so the admin still works.
// On Vercel the file system is read-only, so Blob is required there.
function isLocalMode() {
  return !hasBlobStore() && !process.env.VERCEL;
}

export function hasStorage() {
  return hasBlobStore() || isLocalMode();
}

const LOCAL_DATA = path.join(process.cwd(), ".local-data");
const LOCAL_UPLOADS = path.join(process.cwd(), "public", "uploads");
const LOCAL_UPLOADS_URL = "/uploads/";

function localDataFile(folder: string) {
  return path.join(LOCAL_DATA, folder, "latest.txt");
}

// Data is saved as a new file under `folder` each time instead of overwriting
// one file: the Blob CDN can keep serving an overwritten public file for up to
// a minute, but a new file is always read fresh. The newest file is current.
async function filesNewestFirst(folder: string) {
  const { blobs } = await list({ prefix: folder });
  return blobs.sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  );
}

export async function readLatest(folder: string): Promise<string | null> {
  if (isLocalMode()) {
    return readFile(localDataFile(folder), "utf8").catch(() => null);
  }
  const [latest] = await filesNewestFirst(folder);
  if (!latest) return null;
  const response = await fetch(latest.url);
  if (!response.ok) {
    throw new Error(`Could not read ${latest.pathname} from Vercel Blob (${response.status}).`);
  }
  return response.text();
}

export async function saveNewVersion(
  folder: string,
  body: string,
  { contentType, keep }: { contentType: string; keep: number },
) {
  if (isLocalMode()) {
    const file = localDataFile(folder);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body, "utf8");
    return;
  }
  const existing = await filesNewestFirst(folder);
  await put(`${folder}v-${Date.now()}.txt`, body, {
    access: "public",
    addRandomSuffix: true,
    contentType,
  });
  // Keep a few older versions as a backup; remove the rest.
  const outdated = existing.slice(Math.max(keep - 1, 0)).map((blob) => blob.url);
  if (outdated.length > 0) {
    await del(outdated).catch((error) => console.error("Could not remove old versions", error));
  }
}

export async function uploadPublicFile(pathname: string, file: File) {
  if (isLocalMode()) {
    const extension = path.extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, "");
    const name = `${path.basename(pathname, path.extname(pathname)).replace(/[^a-zA-Z0-9-]/g, "-")}-${randomBytes(6).toString("hex")}${extension}`;
    await mkdir(LOCAL_UPLOADS, { recursive: true });
    await writeFile(path.join(LOCAL_UPLOADS, name), Buffer.from(await file.arrayBuffer()));
    return `${LOCAL_UPLOADS_URL}${name}`;
  }
  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
  });
  return blob.url;
}

export function isStoredFile(url: string) {
  return url.includes(".blob.vercel-storage.com") || url.startsWith(LOCAL_UPLOADS_URL);
}

export async function deleteFile(url: string) {
  if (url.startsWith(LOCAL_UPLOADS_URL)) {
    await unlink(path.join(LOCAL_UPLOADS, path.basename(url)));
    return;
  }
  await del(url);
}
