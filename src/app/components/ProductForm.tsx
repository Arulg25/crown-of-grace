import ImageField from "@/app/components/ImageField";
import { MAX_PRODUCT_IMAGES, type Category, type Product } from "@/lib/products";

type ProductFormProps = {
  product?: Product;
  categories: Category[];
  action: (formData: FormData) => Promise<void>;
};

export default function ProductForm({ product, categories, action }: ProductFormProps) {
  return (
    <form action={action} className="product-form">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="form-grid">
        <label>
          <span>Product name</span>
          <input name="name" defaultValue={product?.name} required maxLength={80} />
        </label>
        <label>
          <span>Category</span>
          <select name="category" defaultValue={product?.category ?? categories[0]} required>
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Price (₹)</span>
          <input name="price" type="number" min="1" step="1" defaultValue={product?.price} required />
        </label>
        <ImageField currentImages={product?.images} max={MAX_PRODUCT_IMAGES} />
        <label className="full-width">
          <span>Description</span>
          <textarea name="description" rows={5} defaultValue={product?.description} required maxLength={500} />
        </label>
        <label className="trend-toggle full-width">
          <input name="isFeatured" type="checkbox" defaultChecked={product?.isFeatured} />
          <span className="trend-toggle-track" aria-hidden="true"><span /></span>
          <span className="trend-toggle-text">
            <strong>✦ Mark as Trending</strong>
            <small>Shows a Trending badge and lists it under &quot;Featured pieces&quot; on the home page.</small>
          </span>
        </label>
      </div>
      <div className="form-actions">
        <button className="button button-primary" type="submit">
          {product ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}
