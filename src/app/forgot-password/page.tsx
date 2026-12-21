import { RESET_LINK_MINUTES } from "@/lib/admin-account";
import ForgotPasswordForm from "./ForgotPasswordForm";

export const metadata = { title: "Forgot password · Crown of Grace" };

export default function ForgotPasswordPage() {
  return (
    <section className="login-section">
      <div className="login-card">
        <span className="eyebrow">Admin</span>
        <h1>Forgot password</h1>
        <p>Enter the admin email and we will send you a link to choose a new password.</p>
        <ForgotPasswordForm linkMinutes={RESET_LINK_MINUTES} />
      </div>
    </section>
  );
}
