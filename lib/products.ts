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

// Temporary data. It moves into MongoDB in a later step.
export const products: Product[] = [
  {
    id: "p1",
    name: "Vertex 5G 128GB",
    brand: "Vertex",
    category: "Phones",
    price: 24999,
    mrp: 29999,
    rating: 4.3,
    reviews: 1840,
    tint: "#DCE6FB",
    description: "6.6 inch AMOLED display, 50MP camera and a two-day battery.",
  },
  {
    id: "p2",
    name: "Vertex Pro Max 256GB",
    brand: "Vertex",
    category: "Phones",
    price: 79999,
    mrp: 89999,
    rating: 4.6,
    reviews: 920,
    tint: "#E2DCF7",
    description: "Flagship chip, 120Hz display and a triple camera setup.",
  },
  {
    id: "p3",
    name: "Aero Book 14",
    brand: "Aero",
    category: "Laptops",
    price: 54990,
    mrp: 67990,
    rating: 4.4,
    reviews: 610,
    tint: "#D9EFE6",
    description: "14 inch laptop with 16GB RAM and a 512GB SSD. Weighs 1.3 kg.",
  },
  {
    id: "p4",
    name: "Aero Studio 16",
    brand: "Aero",
    category: "Laptops",
    price: 129999,
    mrp: 149999,
    rating: 4.7,
    reviews: 275,
    tint: "#CFE8F0",
    description: "16 inch creator laptop with a dedicated graphics card.",
  },
  {
    id: "p5",
    name: "Sonic Buds Air",
    brand: "Sonic",
    category: "Audio",
    price: 1999,
    mrp: 4999,
    rating: 4.1,
    reviews: 5230,
    tint: "#FBE5CC",
    description: "Wireless earbuds with 30 hours of total playback.",
  },
  {
    id: "p6",
    name: "Sonic Over-Ear ANC",
    brand: "Sonic",
    category: "Audio",
    price: 8499,
    mrp: 12999,
    rating: 4.5,
    reviews: 1102,
    tint: "#F7DADA",
    description: "Active noise cancelling headphones with 40 hours of battery.",
  },
  {
    id: "p7",
    name: "Pulse Watch 2",
    brand: "Pulse",
    category: "Wearables",
    price: 3499,
    mrp: 5999,
    rating: 4.2,
    reviews: 3480,
    tint: "#E3EBCF",
    description: "Heart rate, SpO2 and sleep tracking with a 10 day battery.",
  },
  {
    id: "p8",
    name: "Volt 65W GaN Charger",
    brand: "Volt",
    category: "Accessories",
    price: 1299,
    mrp: 1999,
    rating: 4.4,
    reviews: 2210,
    tint: "#EDE6D6",
    description: "Charges a phone and a laptop together from one small plug.",
  },
];

export function filterProducts(options: {
  category?: string;
  query?: string;
}): Product[] {
  const query = options.query?.trim().toLowerCase();

  return products.filter((p) => {
    if (options.category && p.category !== options.category) return false;
    if (!query) return true;
    return [p.name, p.brand, p.description].some((text) =>
      text.toLowerCase().includes(query)
    );
  });
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
