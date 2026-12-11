import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminUser, parseProductInput } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import { ProductModel } from "@/models/Product";

type Context = { params: { id: string } };

// Product pages are cached after the first visit in production, so after a
// change we tell Next.js to rebuild the pages that show this product.
function refreshPages(id: string) {
  revalidatePath("/");
  revalidatePath(`/products/${id}`);
}

export async function PUT(req: Request, { params }: Context) {
  if (!(await getAdminUser())) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = parseProductInput(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    await connectDB();
    // The id is never changed, so existing links and carts keep working.
    const updated = await ProductModel.findOneAndUpdate({ id: params.id }, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    refreshPages(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Update product failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  if (!(await getAdminUser())) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  try {
    await connectDB();
    const result = await ProductModel.deleteOne({ id: params.id });
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    refreshPages(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete product failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
