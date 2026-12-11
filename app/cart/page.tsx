"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { lines, subtotal, savings, ready, setQuantity, remove } = useCart();

  // Wait for the saved cart to load so an empty message does not flash.
  if (!ready) return null;

  if (lines.length === 0) {
    return (
      <>
        <h1>Your cart</h1>
        <p className="muted">Nothing here yet.</p>
        <Link href="/" className="back">
          Browse gadgets
        </Link>
      </>
    );
  }

  return (
    <>
      <h1>Your cart</h1>

      <ul className="cart-list">
        {lines.map(({ product, quantity }) => (
          <li key={product.id} className="cart-row">
            <div className="cart-art" style={{ background: product.tint }}>
              {product.brand}
            </div>

            <div className="cart-name">
              <Link href={`/products/${product.id}`}>{product.name}</Link>
              <p className="muted">{formatPrice(product.price)} each</p>
            </div>

            <div className="qty">
              <button
                type="button"
                aria-label={`Decrease quantity of ${product.name}`}
                onClick={() => setQuantity(product.id, quantity - 1)}
              >
                −
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                aria-label={`Increase quantity of ${product.name}`}
                onClick={() => setQuantity(product.id, quantity + 1)}
              >
                +
              </button>
            </div>

            <p className="cart-total">
              <strong>{formatPrice(product.price * quantity)}</strong>
              <button
                type="button"
                className="link-button"
                onClick={() => remove(product.id)}
              >
                Remove
              </button>
            </p>
          </li>
        ))}
      </ul>

      <div className="summary">
        <p>
          Subtotal <strong>{formatPrice(subtotal)}</strong>
        </p>
        {savings > 0 && (
          <p className="off">You save {formatPrice(savings)} on the printed price</p>
        )}
        <Link href="/checkout" className="checkout-button">
          Proceed to checkout
        </Link>
      </div>
    </>
  );
}
