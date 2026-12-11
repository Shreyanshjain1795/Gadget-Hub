import crypto from "crypto";

function getKeys() {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) {
    throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set");
  }
  return { id, secret };
}

// Without both keys the shop runs in demo mode (no real Razorpay call).
export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

// The key id is public (the payment window needs it). The secret never leaves the server.
export function getPublicKeyId(): string {
  return getKeys().id;
}

// Asks Razorpay to create an order for this amount. The amount is in paise (1 rupee = 100 paise).
export async function createRazorpayOrder(
  amountInPaise: number,
  receipt: string
): Promise<{ id: string }> {
  const { id, secret } = getKeys();

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
    },
    body: JSON.stringify({ amount: amountInPaise, currency: "INR", receipt }),
  });

  if (!res.ok) {
    throw new Error(`Razorpay order failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

// Razorpay signs "orderId|paymentId" with our secret. If our own calculation
// matches, the payment really came from Razorpay and was not faked in the browser.
export function isValidSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const { secret } = getKeys();
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
