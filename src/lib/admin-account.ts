import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  randomUUID,
  scrypt,
} from "node:crypto";
import {
  createSignedToken,
  deriveKey,
  isAdminEmail,
  isValidSignedToken,
  safeEqual,
} from "@/lib/auth";
import { hasBlobStore, readLatest, saveNewVersion } from "@/lib/blob-store";

// A password set through "Forgot password" is saved in Vercel Blob, hashed and
// then encrypted with a key derived from the Vercel settings (see auth.ts).
// If those settings change, the saved password can no longer be read and
// ADMIN_PASSWORD applies again.
const PASSWORD_FOLDER = "data/admin/";
export const RESET_LINK_MINUTES = 30;
export const MIN_PASSWORD_LENGTH = 8;

type SavedPassword = { id: string; salt: string; hash: string };

function hashPassword(password: string, salt: string) {
  return new Promise<string>((resolve, reject) => {
    scrypt(password, Buffer.from(salt, "base64"), 64, (error, key) =>
      error ? reject(error) : resolve(key.toString("base64")),
    );
  });
}

function encrypt(saved: SavedPassword) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveKey("saved-password"), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(saved), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}

function decrypt(text: string): SavedPassword | null {
  try {
    const raw = Buffer.from(text, "base64");
    const decipher = createDecipheriv("aes-256-gcm", deriveKey("saved-password"), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const json = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
    return JSON.parse(json) as SavedPassword;
  } catch {
    return null; // saved under different Vercel settings
  }
}

async function readSavedPassword() {
  if (!hasBlobStore()) return null;
  const text = await readLatest(PASSWORD_FOLDER);
  return text ? decrypt(text) : null;
}

export async function checkCredentials(email: string, password: string) {
  if (!isAdminEmail(email)) return false;
  const saved = await readSavedPassword();
  if (saved) return safeEqual(await hashPassword(password, saved.salt), saved.hash);
  return safeEqual(password, process.env.ADMIN_PASSWORD ?? "");
}

export async function saveNewPassword(password: string) {
  const salt = randomBytes(16).toString("base64");
  const saved: SavedPassword = { id: randomUUID(), salt, hash: await hashPassword(password, salt) };
  await saveNewVersion(PASSWORD_FOLDER, encrypt(saved), { contentType: "text/plain", keep: 1 });
}

// A reset link is signed together with the id of the current password, so it
// stops working as soon as it has been used to set a new one.
async function resetPurpose() {
  return `reset\n${(await readSavedPassword())?.id ?? "env"}`;
}

export async function createResetToken() {
  return createSignedToken(await resetPurpose(), RESET_LINK_MINUTES * 60 * 1000);
}

export async function isValidResetToken(token: string | undefined) {
  if (!token) return false;
  return isValidSignedToken(await resetPurpose(), token);
}
