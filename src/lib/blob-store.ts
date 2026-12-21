import { del, list, put } from "@vercel/blob";

// A Blob store connected in Vercel provides BLOB_STORE_ID (OIDC sign-in) and/or
// BLOB_READ_WRITE_TOKEN; the SDK accepts either.
export function hasBlobStore() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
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
  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
  });
  return blob.url;
}

export async function deleteFile(url: string) {
  await del(url);
}
