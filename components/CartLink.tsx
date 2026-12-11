"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function CartLink() {
  const { count, ready } = useCart();

  return (
    <Link href="/cart" className="cart-link">
      Cart
      {ready && count > 0 && <span className="cart-count">{count}</span>}
    </Link>
  );
}
