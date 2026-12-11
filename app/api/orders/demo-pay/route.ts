import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { OrderModel } from "@/models/Order";

// Marks a demo order as paid. This only works while Razorpay keys are NOT set,
// so once real keys are added this route is switched off.
export async function POST(req: Request) {
  if (isRazorpayConfigured()) {
    return NextResponse.json({ error: "This payment method is switched off." }, { status: 404 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const orderId = String(body.orderId ?? "");
  if (!mongoose.isValidObjectId(orderId)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  try {
    await connectDB();

    // The order must belong to the logged-in user and must be a demo order.
    const order = await OrderModel.findOne({ _id: orderId, user: user.id });
    if (!order || !order.razorpayOrderId.startsWith("demo_")) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status !== "paid") {
      order.status = "paid";
      order.razorpayPaymentId = `demo_${orderId}`;
      await order.save();
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Demo payment failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
