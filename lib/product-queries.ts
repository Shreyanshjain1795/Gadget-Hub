import { connectDB } from "@/lib/db";
import { ProductModel, ProductDoc } from "@/models/Product";
import { categories, Category, Product } from "@/lib/products";

// Copies only the fields we want, so MongoDB's internal _id never reaches a page.
function toProduct(doc: ProductDoc): Product {
  return {
    id: doc.id,
    name: doc.name,
    brand: doc.brand,
    category: doc.category as Category,
    price: doc.price,
    mrp: doc.mrp,
    rating: doc.rating,
    reviews: doc.reviews,
    tint: doc.tint,
    description: doc.description,
  };
}

// Stops a search like "a(b" from being read as a pattern.
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function filterProducts(options: {
  category?: string;
  query?: string;
}): Promise<Product[]> {
  await connectDB();

  const filter: Record<string, unknown> = {};

  if (options.category && categories.includes(options.category as Category)) {
    filter.category = options.category;
  } else if (options.category) {
    return []; // unknown category in the URL
  }

  const query = options.query?.trim();
  if (query) {
    const pattern = new RegExp(escapeRegex(query), "i");
    filter.$or = [{ name: pattern }, { brand: pattern }, { description: pattern }];
  }

  const docs = await ProductModel.find(filter).sort({ createdAt: 1, id: 1 }).lean();
  return docs.map(toProduct);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  await connectDB();
  const doc = await ProductModel.findOne({ id }).lean();
  return doc ? toProduct(doc) : undefined;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({ id: { $in: ids } }).lean();
  return docs.map(toProduct);
}
