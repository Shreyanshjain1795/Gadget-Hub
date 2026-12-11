import ProductCard from "@/components/ProductCard";
import { categories } from "@/lib/products";
import { filterProducts } from "@/lib/product-queries";

type SearchParams = { category?: string; q?: string };

// Builds a link that keeps the current search word when the category changes.
function buildHref(category?: string, q?: string): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const { category, q } = searchParams;
  const items = await filterProducts({ category, query: q });

  return (
    <>
      <section className="hero">
        <h1>Find your next gadget.</h1>
        <p className="muted">
          Phones, laptops, audio and wearables with the discount already applied.
        </p>
      </section>

      <form action="/" className="search" role="search">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search by name or brand"
          aria-label="Search products"
        />
        {category && <input type="hidden" name="category" value={category} />}
        <button type="submit">Search</button>
      </form>

      <nav className="filters" aria-label="Categories">
        <a href={buildHref(undefined, q)} aria-current={!category ? "page" : undefined}>
          All
        </a>
        {categories.map((c) => (
          <a
            key={c}
            href={buildHref(c, q)}
            aria-current={category === c ? "page" : undefined}
          >
            {c}
          </a>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="muted">
          Nothing matches{q ? <> &ldquo;{q}&rdquo;</> : " this filter"}. Try
          another word, or <a href="/">clear the search</a>.
        </p>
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
