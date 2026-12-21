import Image from "next/image";
import Link from "next/link";
import { logoutAction } from "@/app/auth-actions";
import { getCategories, getProducts, MAX_CATEGORY_LENGTH } from "@/lib/products";
import { Suspense } from "react";
import CategoryForm from "./CategoryForm";
import RowActions from "./RowActions";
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
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th className="table-sno">S.No</th><th>Image</th><th>Name</th><th>Category</th><th>Description</th>
              <th>Price</th><th>Featured</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={product.id}>
                <td className="table-sno" data-label="S.No">{index + 1}</td>
                <td className="table-image-cell" data-label="Image">
                  <a href={product.imageUrl} target="_blank" rel="noreferrer" title="Open full image">
                    <Image className="table-image" src={product.imageUrl} alt={product.name} width={90} height={90} />
                  </a>
                </td>
                <td className="table-name" data-label="Name"><strong>{product.name}</strong></td>
                <td data-label="Category"><span className="table-badge">{product.category}</span></td>
                <td className="table-description" data-label="Description">{product.description}</td>
                <td className="table-price" data-label="Price">₹{product.price.toLocaleString("en-IN")}</td>
                <td data-label="Featured">
                  <span className={`table-badge ${product.isFeatured ? "badge-yes" : "badge-no"}`}>
                    {product.isFeatured ? "Yes" : "No"}
                  </span>
                </td>
                <td className="table-actions-cell" data-label="Actions">
                  <RowActions id={product.id} name={product.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
