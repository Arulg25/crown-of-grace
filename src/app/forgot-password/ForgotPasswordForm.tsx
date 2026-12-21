"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction, type ForgotState } from "@/app/auth-actions";

export default function ForgotPasswordForm({ linkMinutes }: { linkMinutes: number }) {
  const [state, formAction, pending] = useActionState<ForgotState, FormData>(
    requestPasswordResetAction,
    {},
  );

  if (state.sent) {
    return (
      <div className="login-form">
        <p className="login-success" role="status">
          If that is the admin email, a reset link is on its way. Check your inbox and the Spam
          folder. The link works for {linkMinutes} minutes.
        </p>
        <Link className="login-link" href="/login">← Back to sign in</Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="login-form">
      <label>
        <span>Admin email</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      {state.error && <p className="login-error" role="alert">{state.error}</p>}
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <Link className="login-link" href="/login">← Back to sign in</Link>
    </form>
  );
}
