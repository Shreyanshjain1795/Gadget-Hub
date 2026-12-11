import Link from "next/link";
import { Product } from "@/lib/products";
import { discountPercent, formatPrice } from "@/lib/format";

export default function ProductCard({ product }: { product: Product }) {
  const off = discountPercent(product.price, product.mrp);

  return (
    <Link href={`/products/${product.id}`} className="card-link">
      <article className="card">
        <div className="card-art" style={{ background: product.tint }}>
          <span>{product.brand}</span>
        </div>
        <div className="card-body">
          <h3>{product.name}</h3>
          <p className="muted">{product.description}</p>
          <p className="rating">
            {product.rating} out of 5 from{" "}
            {product.reviews.toLocaleString("en-IN")} reviews
          </p>
          <p className="price-row">
            <strong>{formatPrice(product.price)}</strong>
            <s className="muted">{formatPrice(product.mrp)}</s>
            <span className="off">{off}% off</span>
          </p>
        </div>
      </article>
    </Link>
  );
}
