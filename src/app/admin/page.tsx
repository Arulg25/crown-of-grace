import Image from "next/image";
import Link from "next/link";
import { logoutAction } from "@/app/auth-actions";
import { getProducts } from "@/lib/products";

export default async function AdminPage() {
  const products = await getProducts();

  return (
    <section className="admin-section">
      <div className="admin-heading">
        <div><span className="eyebrow">Admin dashboard</span><h1>Manage products</h1></div>
        <div className="admin-heading-actions">
          <Link className="button button-primary" href="/admin/create">+ Add product</Link>
          <form action={logoutAction}>
            <button className="button button-ghost" type="submit">Log out</button>
          </form>
        </div>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Featured</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="table-product">
                    <Image src={product.imageUrl} alt="" width={54} height={54} />
                    <strong>{product.name}</strong>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>₹{product.price.toLocaleString("en-IN")}</td>
                <td>{product.isFeatured ? "Yes" : "No"}</td>
                <td>
                  <div className="table-actions">
                    <Link href={`/admin/${product.id}/edit`}>Edit</Link>
                    <Link className="danger" href={`/admin/${product.id}/delete`}>Delete</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
