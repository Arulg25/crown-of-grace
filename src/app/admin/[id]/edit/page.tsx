import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProductAction } from "@/app/actions";
import ProductForm from "@/app/components/ProductForm";
import { getProduct } from "@/lib/products";

export const instant = false;

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(Number(id));
  if (!product) notFound();

  return (
    <section className="form-section">
      <div className="form-heading">
        <span className="eyebrow">Admin</span>
        <h1>Edit product</h1>
      </div>
      <ProductForm product={product} action={updateProductAction} />
      <Link className="back-link" href="/admin">← Back to products</Link>
    </section>
  );
}
