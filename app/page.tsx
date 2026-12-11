import ProductCard from "@/components/ProductCard";
import { categories, getProductsByCategory } from "@/lib/products";

export default function Home({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const active = searchParams.category;
  const items = getProductsByCategory(active);

  return (
    <>
      <section className="hero">
        <h1>Good gadgets, priced in rupees and nothing else.</h1>
        <p className="muted">
          Phones, laptops, audio and wearables with the discount already applied.
        </p>
      </section>

      <nav className="filters" aria-label="Categories">
        <a href="/" aria-current={!active ? "page" : undefined}>
          All
        </a>
        {categories.map((c) => (
          <a
            key={c}
            href={`/?category=${c}`}
            aria-current={active === c ? "page" : undefined}
          >
            {c}
          </a>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="muted">No products in this category yet.</p>
      ) : (
        <section className="grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </section>
      )}
    </>
  );
}
