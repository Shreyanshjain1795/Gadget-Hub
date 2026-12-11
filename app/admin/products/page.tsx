import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminUser } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { filterProducts } from "@/lib/product-queries";

export default async function AdminProducts() {
  if (!(await getAdminUser())) notFound();

  const products = await filterProducts({});

  return (
    <>
      <div className="admin-head">
        <h1>Products</h1>
        <Link href="/admin/products/new" className="checkout-button">
          Add product
        </Link>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>MRP</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{formatPrice(p.mrp)}</td>
                <td>
                  <Link href={`/admin/products/${p.id}`}>Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
