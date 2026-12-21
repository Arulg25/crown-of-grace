import Link from "next/link";
import { redirect } from "next/navigation";
import ProductCard from "@/app/components/ProductCard";
import SortSelect from "@/app/catalog/SortSelect";
import { getCategories, getProducts, type Product } from "@/lib/products";

export const instant = false;

const SORTS = {
  featured: { label: "Featured", compare: (a: Product, b: Product) => Number(b.isFeatured) - Number(a.isFeatured) },
  newest: { label: "Newest", compare: (a: Product, b: Product) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || b.id - a.id },
  "price-asc": { label: "Price: low to high", compare: (a: Product, b: Product) => a.price - b.price },
  "price-desc": { label: "Price: high to low", compare: (a: Product, b: Product) => b.price - a.price },
} as const;
type SortKey = keyof typeof SORTS;

function href(category: string, sort: SortKey) {
  const params = new URLSearchParams();
  if (category !== "All") params.set("category", category);
  if (sort !== "featured") params.set("sort", sort);
  const query = params.toString();
  return query ? `/catalog?${query}` : "/catalog";
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const { category, sort: sortParam } = await searchParams;
  // Old links used the category's former name.
  if (category === "Kamalan") redirect("/catalog?category=Earrings");

  const [allProducts, categories] = await Promise.all([getProducts(), getCategories()]);
  const activeCategory = category && categories.includes(category) ? category : "All";
  const sort: SortKey = sortParam && sortParam in SORTS ? (sortParam as SortKey) : "featured";
  const products = (
    activeCategory === "All" ? allProducts : allProducts.filter((product) => product.category === activeCategory)
  ).sort(SORTS[sort].compare);
  const countOf = (name: string) =>
    name === "All" ? allProducts.length : allProducts.filter((product) => product.category === name).length;

  return (
    <>
      <section className="shop-hero">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          {activeCategory === "All" ? <span>Shop</span> : <><Link href="/catalog">Shop</Link><span aria-hidden="true">/</span><span>{activeCategory}</span></>}
        </nav>
        <h1>{activeCategory === "All" ? "The Collection" : activeCategory}</h1>
        <p>Choose a piece that feels beautifully yours.</p>
      </section>

      <section className="section catalog-section">
        <div className="shop-toolbar">
          <nav className="filter-bar" aria-label="Filter by category">
            {["All", ...categories].map((item) => (
              <Link key={item} className={activeCategory === item ? "active" : ""} href={href(item, sort)}
                aria-current={activeCategory === item ? "page" : undefined}>
                {item}
                <span>{countOf(item)}</span>
              </Link>
            ))}
          </nav>
          <div className="shop-meta">
            <span className="shop-count">
              {products.length} {products.length === 1 ? "piece" : "pieces"}
            </span>
            <SortSelect
              value={sort}
              options={Object.entries(SORTS).map(([key, { label }]) => ({ value: key, label, href: href(activeCategory, key as SortKey) }))}
            />
          </div>
        </div>

        {products.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">♕</span>
            <h2>New pieces coming soon</h2>
            <p>Nothing in {activeCategory} just yet. Explore the full collection meanwhile.</p>
            <Link className="button button-primary" href="/catalog">View all pieces</Link>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>
    </>
  );
}
