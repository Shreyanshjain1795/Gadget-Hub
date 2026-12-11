"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function AddToCartButton({ productId }: { productId: string }) {
  const { add, lines, ready } = useCart();
  const inCart = ready
    ? lines.find((l) => l.product.id === productId)?.quantity ?? 0
    : 0;

  return (
    <div className="add-to-cart">
      <button type="button" onClick={() => add(productId)}>
        Add to cart
      </button>
      {inCart > 0 && (
        <p role="status">
          {inCart} in your cart. <Link href="/cart">View cart</Link>
        </p>
      )}
    </div>
  );
}
