import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { getAdminUser } from "@/lib/admin";
import { getProductById } from "@/lib/product-queries";

export default async function EditProduct({ params }: { params: { id: string } }) {
  if (!(await getAdminUser())) notFound();

  const product = await getProductById(params.id);
  if (!product) notFound();

  return (
    <div className="auth-page">
      <h1>Edit product</h1>
      <ProductForm product={product} />
    </div>
  );
}
