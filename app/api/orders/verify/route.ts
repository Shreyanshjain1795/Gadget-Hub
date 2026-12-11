import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { isValidSignature } from "@/lib/razorpay";
import { OrderModel } from "@/models/Order";

export async function POST(req: Request) {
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

  const razorpayOrderId = String(body.razorpay_order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? "");
  const signature = String(body.razorpay_signature ?? "");

  try {
    await connectDB();

    // The order must belong to the person who is logged in.
    const order = await OrderModel.findOne({ razorpayOrderId, user: user.id });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.status === "paid") {
      return NextResponse.json({ ok: true });
    }

    if (!paymentId || !signature || !isValidSignature(razorpayOrderId, paymentId, signature)) {
      return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
    }

    order.status = "paid";
    order.razorpayPaymentId = paymentId;
    await order.save();

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Verify payment failed:", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
