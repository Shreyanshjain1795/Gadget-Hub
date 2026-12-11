"use client";

import Link from "next/link";
import Script from "next/script";
import { FormEvent, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: () => void) => void;
    };
  }
}

export default function CheckoutForm() {
  const { lines, subtotal, ready, clear } = useCart();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Set when the shop is in demo mode and the order is waiting for the fake payment.
  const [demoOrderId, setDemoOrderId] = useState("");

  if (!ready) return null;

  if (lines.length === 0) {
    return (
      <>
        <p className="muted">Your cart is empty.</p>
        <Link href="/" className="back">
          Browse gadgets
        </Link>
      </>
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    setLoading(true);

    const address = Object.fromEntries(new FormData(e.currentTarget));

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ id: l.product.id, quantity: l.quantity })),
          address,
        }),
      });
      const order = await res.json();

      if (!res.ok) {
        setError(order.error ?? "Something went wrong.");
        setLoading(false);
        return;
      }

      if (order.demo) {
        setDemoOrderId(order.orderId);
        setLoading(false);
        return;
      }

      if (!window.Razorpay) {
        setError("The payment window could not load. Refresh the page and try again.");
        setLoading(false);
        return;
      }

      const payment = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: "INR",
        name: "Gadget Hub",
        description: "Gadget order",
        order_id: order.razorpayOrderId,
        prefill: { name: order.name, email: order.email, contact: String(address.phone) },
        theme: { color: "#2F5BEA" },
        handler: async (response: Record<string, string>) => {
          // The server checks the signature before the order counts as paid.
          const verify = await fetch("/api/orders/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verify.ok) {
            clear();
            window.location.assign("/orders?placed=1");
          } else {
            setError(
              `Your payment went through but we could not confirm it. Keep this payment id: ${response.razorpay_payment_id}`
            );
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });

      payment.on("payment.failed", () => {
        setError("The payment failed. You can try again.");
        setLoading(false);
      });
      payment.open();
    } catch {
      setError("Could not reach the server. Check your connection.");
      setLoading(false);
    }
  }

  async function payDemo() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/orders/demo-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: demoOrderId }),
      });
      if (res.ok) {
        clear();
        window.location.assign("/orders?placed=1");
        return;
      }
      const json = await res.json();
      setError(json.error ?? "Something went wrong.");
    } catch {
      setError("Could not reach the server. Check your connection.");
    }
    setLoading(false);
  }

  return (
    <div className="checkout">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      {demoOrderId ? (
        <div className="demo-pay">
          <h2>Payment</h2>
          <p className="muted">
            No real money is charged in this store.
          </p>
          <p className="order-total">
            Amount <strong>{formatPrice(subtotal)}</strong>
          </p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button type="button" onClick={payDemo} disabled={loading}>
            {loading ? "Please wait" : "Complete payment"}
          </button>
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="auth-form checkout-form">
        <h2>Delivery address</h2>
        <label>
          Full name
          <input name="name" type="text" autoComplete="name" required />
        </label>
        <label>
          Phone number
          <input name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel-national" required />
        </label>
        <label>
          Address
          <input name="line1" type="text" autoComplete="street-address" required />
        </label>
        <label>
          City
          <input name="city" type="text" autoComplete="address-level2" required />
        </label>
        <label>
          State
          <input name="state" type="text" autoComplete="address-level1" required />
        </label>
        <label>
          Pincode
          <input name="pincode" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="postal-code" required />
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait" : `Pay ${formatPrice(subtotal)}`}
        </button>
      </form>
      )}

      <aside className="order-summary">
        <h2>Your order</h2>
        <ul>
          {lines.map(({ product, quantity }) => (
            <li key={product.id}>
              <span>
                {product.name} <span className="muted">x {quantity}</span>
              </span>
              <strong>{formatPrice(product.price * quantity)}</strong>
            </li>
          ))}
        </ul>
        <p className="order-total">
          Total <strong>{formatPrice(subtotal)}</strong>
        </p>
      </aside>
    </div>
  );
}
