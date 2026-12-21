import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Admin sign-in settings come from environment variables set in Vercel:
//   ADMIN_EMAIL     the admin's email
//   ADMIN_PASSWORD  the starting password ("Forgot password" can replace it)
//   ADMIN_SESSION_SECRET (optional) an extra secret mixed into every key
// All keys are derived from these values, so changing any of them in Vercel
// signs everyone out and makes ADMIN_PASSWORD the password again.
export const SESSION_COOKIE = "cog_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}

function adminEmail() {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}

export function deriveKey(purpose: string) {
  const base = createHash("sha256")
    .update(
      [
        "crown-of-grace-admin",
        process.env.ADMIN_SESSION_SECRET ?? "",
        adminEmail(),
        process.env.ADMIN_PASSWORD ?? "",
      ].join("\n"),
    )
    .digest();
  return createHmac("sha256", base).update(purpose).digest();
}

export function sign(purpose: string, value: string) {
  return createHmac("sha256", deriveKey(purpose)).update(value).digest("base64url");
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isAdminEmail(email: string) {
  return isAuthConfigured() && safeEqual(email.trim().toLowerCase(), adminEmail());
}

// "<expiry>.<signature>" tokens, used for the login cookie and reset links.
export function createSignedToken(purpose: string, lifetimeMs: number) {
  const expires = String(Date.now() + lifetimeMs);
  return `${expires}.${sign(purpose, expires)}`;
}

export function isValidSignedToken(purpose: string, token: string | undefined) {
  if (!token || !isAuthConfigured()) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !safeEqual(signature, sign(purpose, expires))) return false;
  return Number(expires) > Date.now();
}

// The session does not depend on a password saved through "Forgot password",
// so the proxy can check it without reading Blob storage.
export function createSessionToken() {
  return createSignedToken("session", SESSION_MAX_AGE * 1000);
}

export function isValidSessionToken(token: string | undefined) {
  return isValidSignedToken("session", token);
}
