import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="auth-page">
      <h1>Log in</h1>
      <AuthForm mode="login" />
      <p className="muted">
        New here? <Link href="/register">Create an account</Link>
      </p>
    </div>
  );
}
