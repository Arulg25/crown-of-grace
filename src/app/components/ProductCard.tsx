import Image from "next/image";
import Link from "next/link";
import AddToBag from "@/app/components/AddToBag";
import type { Product } from "@/lib/products";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link href={`/catalog/${product.id}`}>
        <div className="product-image">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
          />
          {product.isFeatured && <span className="product-badge">Trending</span>}
        </div>
        <div className="product-info">
          <small>{product.category}</small>
          <h3>{product.name}</h3>
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
        </div>
      </Link>
      <AddToBag product={product} />
    </article>
  );
}
