"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkCredentials,
  createResetToken,
  isValidResetToken,
  MIN_PASSWORD_LENGTH,
  RESET_LINK_MINUTES,
  saveNewPassword,
} from "@/lib/admin-account";
import {
  createSessionToken,
  isAdminEmail,
  isAuthConfigured,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/auth";
import { hasBlobStore } from "@/lib/blob-store";
import { isEmailConfigured, sendEmail } from "@/lib/email";

const NOT_SET_UP =
  "Admin login is not set up yet. In Vercel, add ADMIN_EMAIL and ADMIN_PASSWORD under Settings → Environment Variables, then redeploy.";

async function startSession() {
  (await cookies()).set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!isAuthConfigured()) return { error: NOT_SET_UP };

  let valid = false;
  try {
    valid = await checkCredentials(email, password);
  } catch (error) {
    console.error("Sign-in check failed", error);
    return { error: "Could not sign in right now. Please try again in a minute." };
  }
  if (!valid) return { error: "Incorrect email or password." };

  await startSession();
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export type ForgotState = { error?: string; sent?: boolean };

// Limits reset emails to one a minute per server, so the form cannot be used
// to flood the admin's inbox.
let lastResetEmailAt = 0;

async function siteUrl() {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}

export async function requestPasswordResetAction(
  _prev: ForgotState,
  formData: FormData,
): Promise<ForgotState> {
  const email = String(formData.get("email") ?? "");

  if (!isAuthConfigured()) return { error: NOT_SET_UP };
  if (!hasBlobStore()) {
    return {
      error:
        "Password reset needs Vercel Blob to save the new password. In Vercel, connect a Blob store to this project, then redeploy.",
    };
  }
  if (!isEmailConfigured()) {
    return {
      error:
        "Password reset email is not set up yet. In Vercel, add RESEND_API_KEY under Settings → Environment Variables, then redeploy.",
    };
  }

  if (isAdminEmail(email) && Date.now() - lastResetEmailAt > 60_000) {
    lastResetEmailAt = Date.now();
    try {
      const link = `${await siteUrl()}/reset-password?token=${encodeURIComponent(await createResetToken())}`;
      await sendEmail({
        to: process.env.ADMIN_EMAIL!,
        subject: "Reset your Crown of Grace admin password",
        text: `Open this link to choose a new admin password: ${link}\n\nThe link works for ${RESET_LINK_MINUTES} minutes and only once. If you did not ask for this, ignore this email.`,
        html: `
          <div style="font-family:Georgia,serif;color:#511526;max-width:480px">
            <h2 style="margin:0 0 12px">Reset your admin password</h2>
            <p>Someone asked to reset the Crown of Grace admin password. Choose a new one here:</p>
            <p><a href="${link}" style="display:inline-block;padding:12px 22px;background:#7d2638;color:#fff;text-decoration:none">Choose a new password</a></p>
            <p style="color:#8a5a66;font-size:14px">The link works for ${RESET_LINK_MINUTES} minutes and only once. If you did not ask for this, you can ignore this email.</p>
          </div>`,
      });
    } catch (error) {
      console.error("Password reset email failed", error);
      lastResetEmailAt = 0;
      return { error: "Could not send the email right now. Please try again in a minute." };
    }
  }

  // The same answer whether or not the email matched, so the form does not
  // reveal the admin email.
  return { sent: true };
}

export type ResetState = { error?: string };

export async function resetPasswordAction(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  if (password !== confirm) return { error: "The two passwords do not match." };

  try {
    if (!(await isValidResetToken(token))) {
      return { error: "This reset link has expired or was already used. Ask for a new one." };
    }
    await saveNewPassword(password);
  } catch (error) {
    console.error("Password reset failed", error);
    return { error: "Could not save the new password. Please try again in a minute." };
  }

  await startSession();
  redirect("/admin");
}
