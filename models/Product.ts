import mongoose, { InferSchemaType, Model } from "mongoose";
import { categories } from "@/lib/products";

const productSchema = new mongoose.Schema(
  {
    // Short public id like "p1". It is used in URLs and in the cart.
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: categories },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    tint: { type: String, default: "#E6EAF2" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export type ProductDoc = InferSchemaType<typeof productSchema>;

export const ProductModel: Model<ProductDoc> =
  mongoose.models.Product || mongoose.model<ProductDoc>("Product", productSchema);
