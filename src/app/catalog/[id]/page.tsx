import Link from "next/link";
import ProductGallery from "@/app/components/ProductGallery";
import { notFound } from "next/navigation";
import AddToBag from "@/app/components/AddToBag";
import { getProduct } from "@/lib/products";

export const instant = false;

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(Number(id));
  if (!product) notFound();

  return (
    <section className="detail-section">
      <ProductGallery images={product.images} name={product.name} />
      <div className="detail-copy">
        <span className="eyebrow">{product.category}</span>
        <h1>{product.name}</h1>
        <p className="detail-price">₹{product.price.toLocaleString("en-IN")}</p>
        <p>{product.description}</p>
        <ul>
          <li>Premium polished finish</li>
          <li>Carefully selected for gifting</li>
          <li>Secure online order</li>
        </ul>
        <AddToBag product={product} className="button button-primary" />
        <Link className="back-link" href={`/catalog?category=${product.category}`}>
          ← Back to {product.category}
        </Link>
      </div>
    </section>
  );
}
