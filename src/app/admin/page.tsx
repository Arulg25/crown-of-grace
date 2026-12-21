import Link from "next/link";
import { logoutAction } from "@/app/auth-actions";
import { getCategories, getProducts, MAX_CATEGORY_LENGTH } from "@/lib/products";
import { Suspense } from "react";
import CategoryForm from "./CategoryForm";
import ProductTable from "./ProductTable";
import StatusToast from "./StatusToast";

export default async function AdminPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <section className="admin-section">
      <Suspense>
        <StatusToast />
      </Suspense>
      <div className="admin-heading">
        <div><span className="eyebrow">Admin dashboard</span><h1>Manage products</h1></div>
        <div className="admin-heading-actions">
          <Link className="button button-primary" href="/admin/create">+ Add product</Link>
          <form action={logoutAction}>
            <button className="button button-ghost" type="submit">Log out</button>
          </form>
        </div>
      </div>
      <div className="category-panel">
        <h2>Categories</h2>
        <div className="category-list">
          {categories.map((category) => (
            <span key={category} className="table-badge">
              {category} · {products.filter((product) => product.category === category).length}
            </span>
          ))}
        </div>
        <CategoryForm maxLength={MAX_CATEGORY_LENGTH} />
      </div>
      <ProductTable
        products={[...products].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || b.id - a.id)}
        categories={categories}
      />
    </section>
  );
}
