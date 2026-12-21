import LoginForm from "./LoginForm";

export const metadata = { title: "Admin login · Crown of Grace" };

export default function LoginPage() {
  return (
    <section className="login-section">
      <div className="login-card">
        <span className="eyebrow">Admin</span>
        <h1>Sign in</h1>
        <p>Sign in to add, edit and update product images.</p>
        <LoginForm />
      </div>
    </section>
  );
}
