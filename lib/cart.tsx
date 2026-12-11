"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import type { Product } from "@/lib/products";

type CartLine = { id: string; quantity: number };

type Action =
  | { type: "load"; lines: CartLine[] }
  | { type: "add"; id: string }
  | { type: "setQuantity"; id: string; quantity: number }
  | { type: "remove"; id: string }
  | { type: "clear" };

const STORAGE_KEY = "gadget-hub-cart";
const MAX_QUANTITY = 10;

function reducer(state: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "load":
      return action.lines;
    case "add": {
      const existing = state.find((l) => l.id === action.id);
      if (!existing) return [...state, { id: action.id, quantity: 1 }];
      return state.map((l) =>
        l.id === action.id
          ? { ...l, quantity: Math.min(l.quantity + 1, MAX_QUANTITY) }
          : l
      );
    }
    case "setQuantity":
      // Going down to 0 removes the item.
      if (action.quantity <= 0) return state.filter((l) => l.id !== action.id);
      return state.map((l) =>
        l.id === action.id
          ? { ...l, quantity: Math.min(action.quantity, MAX_QUANTITY) }
          : l
      );
    case "remove":
      return state.filter((l) => l.id !== action.id);
    case "clear":
      return [];
  }
}

export type DetailedLine = { product: Product; quantity: number };

type CartContextValue = {
  lines: DetailedLine[];
  count: number;
  subtotal: number;
  savings: number;
  ready: boolean;
  add: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readSavedCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        typeof l?.id === "string" && typeof l?.quantity === "number"
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [saved, dispatch] = useReducer(reducer, []);
  // The saved cart only exists in the browser, so the first server render is empty.
  const [ready, setReady] = useState(false);
  // Full product details come from the database through /api/products.
  const [catalog, setCatalog] = useState<Record<string, Product>>({});
  // True once the first product lookup has finished, so the cart page never
  // shows "Nothing here yet" while the products are still loading.
  const [catalogLoaded, setCatalogLoaded] = useState(false);

  useEffect(() => {
    dispatch({ type: "load", lines: readSavedCart() });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Storage can be full or blocked. The cart still works for this visit.
    }
  }, [saved, ready]);

  // Ask the server for the products in the cart whenever the list of ids changes.
  const idList = useMemo(() => saved.map((l) => l.id).sort().join(","), [saved]);

  useEffect(() => {
    if (!ready) return;
    if (!idList) {
      setCatalogLoaded(true);
      return;
    }
    let cancelled = false;

    fetch(`/api/products?ids=${encodeURIComponent(idList)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("failed"))))
      .then((data: { products: Product[] }) => {
        if (cancelled) return;
        setCatalog(Object.fromEntries(data.products.map((p) => [p.id, p])));
      })
      .catch(() => {
        // If the server is unreachable the cart shows what it already has.
      })
      .finally(() => {
        if (!cancelled) setCatalogLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [idList, ready]);

  const value = useMemo<CartContextValue>(() => {
    // Prices always come from the database, never from the browser's saved copy.
    // An id with no product (deleted, or still loading) is simply skipped.
    const lines = saved.flatMap((l) => {
      const product = catalog[l.id];
      return product ? [{ product, quantity: l.quantity }] : [];
    });

    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.quantity, 0),
      subtotal: lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0),
      savings: lines.reduce(
        (sum, l) => sum + (l.product.mrp - l.product.price) * l.quantity,
        0
      ),
      ready: ready && catalogLoaded,
      add: (id) => dispatch({ type: "add", id }),
      setQuantity: (id, quantity) =>
        dispatch({ type: "setQuantity", id, quantity }),
      remove: (id) => dispatch({ type: "remove", id }),
      clear: () => dispatch({ type: "clear" }),
    };
  }, [saved, ready, catalog, catalogLoaded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
