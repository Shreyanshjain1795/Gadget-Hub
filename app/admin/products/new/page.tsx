import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { getAdminUser } from "@/lib/admin";

export default async function NewProduct() {
  if (!(await getAdminUser())) notFound();

  return (
    <div className="auth-page">
      <h1>Add product</h1>
      <ProductForm />
    </div>
  );
}
