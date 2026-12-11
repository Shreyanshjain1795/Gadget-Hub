import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { OrderModel } from "@/models/Order";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: { placed?: string };
}) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <h1>Your orders</h1>
        <p className="muted">
          <Link href="/login" className="back">
            Log in
          </Link>{" "}
          to see your orders.
        </p>
      </>
    );
  }

  await connectDB();
  const orders = await OrderModel.find({ user: user.id }).sort({ createdAt: -1 }).lean();

  return (
    <>
      <h1>Your orders</h1>

      {searchParams.placed && (
        <p className="order-success" role="status">
          Payment received. Thank you for your order.
        </p>
      )}

      {orders.length === 0 ? (
        <p className="muted">
          No orders yet. <Link href="/">Browse gadgets</Link>
        </p>
      ) : (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={String(order._id)} className="order-card">
              <div className="order-head">
                <strong>Order {String(order._id).slice(-6).toUpperCase()}</strong>
                <span className="muted">{dateFormat.format(order.createdAt)}</span>
                <span className={order.status === "paid" ? "badge paid" : "badge"}>
                  {order.status === "paid" ? "Paid" : "Payment pending"}
                </span>
              </div>
              <ul>
                {order.items.map((item) => (
                  <li key={item.productId}>
                    {item.name} <span className="muted">x {item.quantity}</span>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <p className="order-total">
                Total <strong>{formatPrice(order.amount)}</strong>
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
