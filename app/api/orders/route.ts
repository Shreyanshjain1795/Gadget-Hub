import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProductsByIds } from "@/lib/product-queries";
import {
  createRazorpayOrder,
  getPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpay";
import { OrderModel } from "@/models/Order";

const MAX_QUANTITY = 10;

function clean(value: unknown): string {
  return String(value ?? "").trim();
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to place an order." }, { status: 401 });
  }

  let body: { items?: unknown; address?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Only ids and quantities are taken from the browser. Prices are looked up below.
  const wanted = new Map<string, number>();
  if (Array.isArray(body.items)) {
    for (const item of body.items) {
      const id = clean(item?.id);
      const quantity = Number(item?.quantity);
      if (id && Number.isInteger(quantity) && quantity >= 1) {
        wanted.set(id, Math.min((wanted.get(id) ?? 0) + quantity, MAX_QUANTITY));
      }
    }
  }
  if (wanted.size === 0 || wanted.size > 20) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const a = body.address ?? {};
  const address = {
    name: clean(a.name),
    phone: clean(a.phone),
    line1: clean(a.line1),
    city: clean(a.city),
    state: clean(a.state),
    pincode: clean(a.pincode),
  };
  if (
    !address.name ||
    !address.line1 ||
    !address.city ||
    !address.state ||
    !/^\d{10}$/.test(address.phone) ||
    !/^\d{6}$/.test(address.pincode)
  ) {
    return NextResponse.json(
      { error: "Check your address. Phone needs 10 digits and pincode 6 digits." },
      { status: 400 }
    );
  }

  try {
    const products = await getProductsByIds(Array.from(wanted.keys()));
    if (products.length !== wanted.size) {
      return NextResponse.json(
        { error: "Some items in your cart are no longer available." },
        { status: 400 }
      );
    }

    const items = products.map((p) => ({
      productId: p.id,
      name: p.name,
      price: p.price,
      quantity: wanted.get(p.id) ?? 1,
    }));
    const amount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const orderId = new mongoose.Types.ObjectId();
    // Without Razorpay keys the shop runs in demo mode: the order is saved
    // as usual and the "payment" is a button on our own page.
    if (!isRazorpayConfigured()) {
      await OrderModel.create({
        _id: orderId,
        user: user.id,
        items,
        amount,
        address,
        razorpayOrderId: `demo_${orderId}`,
      });
      return NextResponse.json({ demo: true, orderId: String(orderId) });
    }

    const razorpayOrder = await createRazorpayOrder(Math.round(amount * 100), String(orderId));

    await OrderModel.create({
      _id: orderId,
      user: user.id,
      items,
      amount,
      address,
      razorpayOrderId: razorpayOrder.id,
    });

    return NextResponse.json({
      razorpayOrderId: razorpayOrder.id,
      amount: Math.round(amount * 100),
      keyId: getPublicKeyId(),
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error("Create order failed:", error);
    return NextResponse.json(
      { error: "Could not start the payment. Try again." },
      { status: 500 }
    );
  }
}
