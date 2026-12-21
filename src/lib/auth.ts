import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Admin credentials come from environment variables set in Vercel:
//   ADMIN_EMAIL, ADMIN_PASSWORD
//   ADMIN_SESSION_SECRET (optional) signs the login cookie. Without it, a key
//   derived from the email and password is used, so changing the password
//   also signs every admin out.
export const SESSION_COOKIE = "cog_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  return createHash("sha256")
    .update(`crown-of-grace-admin:${process.env.ADMIN_EMAIL}:${process.env.ADMIN_PASSWORD}`)
    .digest("hex");
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}

export function checkCredentials(email: string, password: string) {
  if (!isAuthConfigured()) return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), process.env.ADMIN_EMAIL!.trim().toLowerCase());
  const passwordOk = safeEqual(password, process.env.ADMIN_PASSWORD!);
  return emailOk && passwordOk;
}

export function createSessionToken() {
  const expires = String(Date.now() + SESSION_MAX_AGE * 1000);
  return `${expires}.${sign(expires)}`;
}

export function isValidSessionToken(token: string | undefined) {
  if (!token || !isAuthConfigured()) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}
