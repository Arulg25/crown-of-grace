"use client";

import { useActionState } from "react";
import { resetPasswordAction, type ResetState } from "@/app/auth-actions";

export default function ResetPasswordForm({ token, minLength }: { token: string; minLength: number }) {
  const [state, formAction, pending] = useActionState<ResetState, FormData>(resetPasswordAction, {});

  return (
    <form action={formAction} className="login-form">
      <input type="hidden" name="token" value={token} />
      <label>
        <span>New password</span>
        <input name="password" type="password" autoComplete="new-password" minLength={minLength} required />
      </label>
      <label>
        <span>Type it again</span>
        <input name="confirm" type="password" autoComplete="new-password" minLength={minLength} required />
      </label>
      {state.error && <p className="login-error" role="alert">{state.error}</p>}
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
