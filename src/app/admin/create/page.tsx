import Link from "next/link";
import { createProductAction } from "@/app/actions";
import ProductForm from "@/app/components/ProductForm";
import { getCategories } from "@/lib/products";

export default async function CreateProductPage() {
  const categories = await getCategories();
  return (
    <section className="form-section">
      <div className="form-heading">
        <span className="eyebrow">Admin</span>
        <h1>Add a new product</h1>
      </div>
      <ProductForm categories={categories} action={createProductAction} />
      <Link className="back-link" href="/admin">← Back to products</Link>
    </section>
  );
}
