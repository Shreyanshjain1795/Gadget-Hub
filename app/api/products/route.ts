import { NextResponse } from "next/server";
import { getProductsByIds } from "@/lib/product-queries";

export const dynamic = "force-dynamic";

// The cart lives in the browser and only knows product ids.
// It calls this route to get the real names and prices from the database.
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("ids") ?? "";
  const ids = raw
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 50);

  if (ids.length === 0) return NextResponse.json({ products: [] });

  try {
    const products = await getProductsByIds(ids);
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Could not load products." }, { status: 500 });
  }
}
