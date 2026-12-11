"use client";

import { FormEvent, useState } from "react";
import { categories, Product } from "@/lib/products";

export default function ProductForm({ product }: { product?: Product }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const url = product ? `/api/admin/products/${product.id}` : "/api/admin/products";

  async function send(method: "POST" | "PUT" | "DELETE", body?: unknown) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.ok) {
        window.location.assign("/admin/products");
        return;
      }
      const json = await res.json();
      setError(json.error ?? "Something went wrong.");
    } catch {
      setError("Could not reach the server. Check your connection.");
    }
    setLoading(false);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    send(product ? "PUT" : "POST", Object.fromEntries(new FormData(e.currentTarget)));
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form admin-form">
      <label>
        Name
        <input name="name" type="text" defaultValue={product?.name} required />
      </label>
      <label>
        Brand
        <input name="brand" type="text" defaultValue={product?.brand} required />
      </label>
      <label>
        Category
        <select name="category" defaultValue={product?.category ?? categories[0]} required>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <div className="form-row">
        <label>
          Price (₹)
          <input name="price" type="number" min={1} step={1} defaultValue={product?.price} required />
        </label>
        <label>
          MRP (₹)
          <input name="mrp" type="number" min={1} step={1} defaultValue={product?.mrp} required />
        </label>
      </div>
      <div className="form-row">
        <label>
          Rating (0 to 5)
          <input name="rating" type="number" min={0} max={5} step={0.1} defaultValue={product?.rating ?? 0} />
        </label>
        <label>
          Reviews
          <input name="reviews" type="number" min={0} step={1} defaultValue={product?.reviews ?? 0} />
        </label>
      </div>
      <label>
        Card colour
        <input name="tint" type="color" defaultValue={product?.tint ?? "#e6eaf2"} />
      </label>
      <label>
        Description
        <textarea name="description" rows={3} maxLength={500} defaultValue={product?.description} />
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading}>
        {loading ? "Please wait" : product ? "Save changes" : "Add product"}
      </button>

      {product &&
        (confirmingDelete ? (
          <p className="delete-confirm">
            Delete this product for good?{" "}
            <button type="button" className="link-button danger" disabled={loading} onClick={() => send("DELETE")}>
              Yes, delete
            </button>{" "}
            <button type="button" className="link-button" onClick={() => setConfirmingDelete(false)}>
              Cancel
            </button>
          </p>
        ) : (
          <button type="button" className="link-button danger" onClick={() => setConfirmingDelete(true)}>
            Delete product
          </button>
        ))}
    </form>
  );
}
