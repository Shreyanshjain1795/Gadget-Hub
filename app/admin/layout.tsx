import Link from "next/link";
import { getAdminUser } from "@/lib/admin";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser();

  return (
    <>
      {admin && (
        <nav className="admin-nav" aria-label="Admin">
          <Link href="/admin">Overview</Link>
          <Link href="/admin/products">Products</Link>
          <Link href="/admin/orders">Orders</Link>
        </nav>
      )}
      {children}
    </>
  );
}
