import { notFound } from "next/navigation";
import { getAdminUser } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";

export default async function AdminHome() {
  // Each admin page checks on its own. Everyone else sees a plain 404.
  if (!(await getAdminUser())) notFound();

  await connectDB();
  const [productCount, [paid]] = await Promise.all([
    ProductModel.countDocuments(),
    OrderModel.aggregate<{ revenue: number; count: number }>([
      { $match: { status: "paid" } },
      { $group: { _id: null, revenue: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]),
  ]);

  return (
    <>
      <h1>Admin</h1>
      <div className="stats">
        <div className="stat">
          <span className="muted">Paid orders</span>
          <strong>{paid?.count ?? 0}</strong>
        </div>
        <div className="stat">
          <span className="muted">Revenue</span>
          <strong>{formatPrice(paid?.revenue ?? 0)}</strong>
        </div>
        <div className="stat">
          <span className="muted">Products</span>
          <strong>{productCount}</strong>
        </div>
      </div>
    </>
  );
}
