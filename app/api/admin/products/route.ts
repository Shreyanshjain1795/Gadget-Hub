import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminUser, parseProductInput, slugify } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import { ProductModel } from "@/models/Product";

export async function POST(req: Request) {
  // The real protection: every admin request is checked on the server.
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

    // Make a unique URL id from the name: vertex-5g, vertex-5g-2, and so on.
    const base = slugify(parsed.data.name);
    let id = base;
    for (let n = 2; await ProductModel.exists({ id }); n++) {
      id = `${base}-${n}`;
    }

    await ProductModel.create({ id, ...parsed.data });
    revalidatePath("/");
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    console.error("Create product failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
