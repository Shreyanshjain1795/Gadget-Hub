import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import { getProductById, products } from "@/lib/products";
import { discountPercent, formatPrice } from "@/lib/format";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export default function ProductPage({ params }: { params: { id: string } }) {
  const product = getProductById(params.id);

  // An unknown id shows the 404 page instead of crashing.
  if (!product) notFound();

  const off = discountPercent(product.price, product.mrp);

  return (
    <>
      <a href="/" className="back">
        Back to all products
      </a>

      <div className="detail">
        <div className="detail-art" style={{ background: product.tint }}>
          <span>{product.brand}</span>
        </div>

        <div className="detail-info">
          <p className="muted">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="rating">
            {product.rating} out of 5 from{" "}
            {product.reviews.toLocaleString("en-IN")} reviews
          </p>
          <p className="price-row detail-price">
            <strong>{formatPrice(product.price)}</strong>
            <s className="muted">{formatPrice(product.mrp)}</s>
            <span className="off">{off}% off</span>
          </p>
          <p>{product.description}</p>
          <AddToCartButton productId={product.id} />
        </div>
      </div>
    </>
  );
}
