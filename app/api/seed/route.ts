import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { seedProducts } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

// Open /api/seed once in the browser to fill the database.
// Running it again is safe: products are matched by id and updated, not duplicated.
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available." }, { status: 404 });
  }

  try {
    await connectDB();
    await ProductModel.bulkWrite(
      seedProducts.map((p) => ({
        updateOne: { filter: { id: p.id }, update: { $set: p }, upsert: true },
      }))
    );
    const total = await ProductModel.countDocuments();
    return NextResponse.json({ ok: true, productsInDatabase: total });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
