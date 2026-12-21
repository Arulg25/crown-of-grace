import Link from "next/link";
import { createProductAction } from "@/app/actions";
import ProductForm from "@/app/components/ProductForm";

export default function CreateProductPage() {
  return (
    <section className="form-section">
      <div className="form-heading">
        <span className="eyebrow">Admin</span>
        <h1>Add a new product</h1>
      </div>
      <ProductForm action={createProductAction} />
      <Link className="back-link" href="/admin">← Back to products</Link>
    </section>
  );
}
