"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { getProductById, Product } from "@/lib/products";

type CartLine = { id: string; quantity: number };

type Action =
  | { type: "load"; lines: CartLine[] }
  | { type: "add"; id: string }
  | { type: "setQuantity"; id: string; quantity: number }
  | { type: "remove"; id: string };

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

  const value = useMemo<CartContextValue>(() => {
    // Look up the full product so prices always come from our own data.
    const lines = saved.flatMap((l) => {
      const product = getProductById(l.id);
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
      ready,
      add: (id) => dispatch({ type: "add", id }),
      setQuantity: (id, quantity) =>
        dispatch({ type: "setQuantity", id, quantity }),
      remove: (id) => dispatch({ type: "remove", id }),
    };
  }, [saved, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
