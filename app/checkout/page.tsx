import Link from "next/link";
import CheckoutForm from "@/components/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";

export default async function CheckoutPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <h1>Checkout</h1>
        <p className="muted">
          Log in or create an account to place your order. Your cart will be kept.
        </p>
        <p>
          <Link href="/login" className="back">
            Log in
          </Link>{" "}
          or{" "}
          <Link href="/register" className="back">
            create an account
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Checkout</h1>
      <CheckoutForm />
    </>
  );
}
