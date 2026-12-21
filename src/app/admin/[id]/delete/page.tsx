import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProductAction } from "@/app/actions";
import { getProduct } from "@/lib/products";

export const instant = false;

export default async function DeleteProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(Number(id));
  if (!product) notFound();

  return (
    <section className="delete-section">
      <div className="delete-card">
        <span className="eyebrow">Confirm delete</span>
        <h1>Delete {product.name}?</h1>
        <p>This will remove the product from the online collection.</p>
        <form action={deleteProductAction}>
          <input type="hidden" name="id" value={product.id} />
          <button className="button button-danger" type="submit">Delete product</button>
          <Link className="button button-ghost" href="/admin">Cancel</Link>
        </form>
      </div>
    </section>
  );
}
