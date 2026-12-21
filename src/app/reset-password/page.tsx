import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { isValidResetToken, MIN_PASSWORD_LENGTH } from "@/lib/admin-account";
import ResetPasswordForm from "./ResetPasswordForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Choose a new password · Crown of Grace",
  // Keeps the reset token in the URL from being sent to other sites.
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  await io(); // the link check reads the current time, so run it per request
  const valid = await isValidResetToken(token).catch(() => false);

  return (
    <section className="login-section">
      <div className="login-card">
        <span className="eyebrow">Admin</span>
        <h1>New password</h1>
        {valid && token ? (
          <>
            <p>Choose a new password for the admin account.</p>
            <ResetPasswordForm token={token} minLength={MIN_PASSWORD_LENGTH} />
          </>
        ) : (
          <>
            <p>This reset link has expired or was already used.</p>
            <Link className="button button-primary" href="/forgot-password">Send a new link</Link>
          </>
        )}
      </div>
    </section>
  );
}
