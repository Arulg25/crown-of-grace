import Link from "next/link";
import ProductCard from "@/app/components/ProductCard";
import { CATEGORIES, getProducts, type Category } from "@/lib/products";

export const instant = false;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = CATEGORIES.includes(category as Category)
    ? (category as Category)
    : "All";
  const allProducts = await getProducts();
  const products =
    activeCategory === "All"
      ? allProducts
      : allProducts.filter((product) => product.category === activeCategory);

  return (
    <>
      <section className="page-hero">
        <span className="eyebrow">Crown of Grace collection</span>
        <h1>{activeCategory === "All" ? "Shop all pieces" : activeCategory}</h1>
        <p>Choose a piece that feels beautifully yours.</p>
      </section>
      <section className="section catalog-section">
        <div className="filter-bar" aria-label="Filter products">
          <Link className={activeCategory === "All" ? "active" : ""} href="/catalog">All</Link>
          {CATEGORIES.map((item) => (
            <Link
              key={item}
              className={activeCategory === item ? "active" : ""}
              href={`/catalog?category=${item}`}
            >
              {item}
            </Link>
          ))}
        </div>
        {products.length === 0 ? (
          <div className="empty-state"><h2>No pieces found</h2><p>Try another category.</p></div>
        ) : (
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>
    </>
  );
}
