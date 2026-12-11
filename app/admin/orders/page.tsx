import { notFound } from "next/navigation";
import { getAdminUser } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { OrderModel } from "@/models/Order";
import "@/models/User"; // makes sure the User model is registered for populate

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export default async function AdminOrders() {
  if (!(await getAdminUser())) notFound();

  await connectDB();
  const orders = await OrderModel.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("user", "name email")
    .lean();

  return (
    <>
      <h1>Orders</h1>

      {orders.length === 0 ? (
        <p className="muted">No orders yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Deliver to</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const customer = order.user as unknown as { name?: string; email?: string } | null;
                const a = order.address ?? { name: "", phone: "", line1: "", city: "", state: "", pincode: "" };
                return (
                  <tr key={String(order._id)}>
                    <td>{String(order._id).slice(-6).toUpperCase()}</td>
                    <td>{dateFormat.format(order.createdAt)}</td>
                    <td>
                      {customer?.name ?? "Deleted user"}
                      <br />
                      <span className="muted">{customer?.email}</span>
                    </td>
                    <td>
                      {order.items.map((i) => (
                        <div key={i.productId}>
                          {i.name} <span className="muted">x {i.quantity}</span>
                        </div>
                      ))}
                    </td>
                    <td>
                      {a.name}, {a.phone}
                      <br />
                      <span className="muted">
                        {a.line1}, {a.city}, {a.state} {a.pincode}
                      </span>
                    </td>
                    <td>{formatPrice(order.amount)}</td>
                    <td>{order.status === "paid" ? "Paid" : "Payment pending"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
