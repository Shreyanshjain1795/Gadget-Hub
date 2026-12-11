import { getCurrentUser } from "@/lib/auth";
import { categories, Category } from "@/lib/products";

// Returns the logged-in user only if they are the admin, otherwise null.
export async function getAdminUser() {
  const user = await getCurrentUser();
  return user?.isAdmin ? user : null;
}

// "Vertex 5G 128GB" -> "vertex-5g-128gb", used as the product id in URLs.
export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "product";
}

export type ProductInput = {
  name: string;
  brand: string;
  category: Category;
  price: number;
  mrp: number;
  rating: number;
  reviews: number;
  tint: string;
  description: string;
};

// Checks everything the form sent. The browser's checks are not enough on their own.
export function parseProductInput(
  body: Record<string, unknown>
): { data: ProductInput } | { error: string } {
  const name = String(body.name ?? "").trim();
  const brand = String(body.brand ?? "").trim();
  const category = String(body.category ?? "") as Category;
  const price = Number(body.price);
  const mrp = Number(body.mrp);
  const rating = body.rating === "" || body.rating == null ? 0 : Number(body.rating);
  const reviews = body.reviews === "" || body.reviews == null ? 0 : Number(body.reviews);
  const tint = String(body.tint ?? "#E6EAF2");
  const description = String(body.description ?? "").trim();

  if (name.length < 2 || name.length > 100) return { error: "Enter a product name." };
  if (!brand || brand.length > 50) return { error: "Enter a brand." };
  if (!categories.includes(category)) return { error: "Choose a category." };
  if (!Number.isInteger(price) || price < 1) return { error: "Price must be a whole number of rupees." };
  if (!Number.isInteger(mrp) || mrp < price) return { error: "MRP must be a whole number, not less than the price." };
  if (!(rating >= 0 && rating <= 5)) return { error: "Rating must be between 0 and 5." };
  if (!Number.isInteger(reviews) || reviews < 0) return { error: "Reviews must be 0 or more." };
  if (!/^#[0-9a-fA-F]{6}$/.test(tint)) return { error: "Pick a valid colour." };
  if (description.length > 500) return { error: "Description is too long (500 characters at most)." };

  return { data: { name, brand, category, price, mrp, rating, reviews, tint, description } };
}
