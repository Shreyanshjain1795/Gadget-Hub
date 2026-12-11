export type Category = "Phones" | "Laptops" | "Audio" | "Wearables" | "Accessories";

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number; // selling price in rupees
  mrp: number; // printed price in rupees
  rating: number;
  reviews: number;
  tint: string; // card background colour until real images are added
  description: string;
};

export const categories: Category[] = [
  "Phones",
  "Laptops",
  "Audio",
  "Wearables",
  "Accessories",
];
