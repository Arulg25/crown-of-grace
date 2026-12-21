import Link from "next/link";
import { redirect } from "next/navigation";
import ProductCard from "@/app/components/ProductCard";
import { getCategories, getProducts } from "@/lib/products";

export const instant = false;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  // Old links used the category's former name.
  if (category === "Kamalan") redirect("/catalog?category=Earrings");
  const [allProducts, categories] = await Promise.all([getProducts(), getCategories()]);
  const activeCategory = category && categories.includes(category) ? category : "All";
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
          {categories.map((item) => (
            <Link
              key={item}
              className={activeCategory === item ? "active" : ""}
              href={`/catalog?category=${encodeURIComponent(item)}`}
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
