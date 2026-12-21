import { CATEGORIES, type Product } from "@/lib/products";

type ProductFormProps = {
  product?: Product;
  action: (formData: FormData) => Promise<void>;
};

export default function ProductForm({ product, action }: ProductFormProps) {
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
          <select name="category" defaultValue={product?.category ?? "Chains"} required>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Price (₹)</span>
          <input name="price" type="number" min="1" step="1" defaultValue={product?.price} required />
        </label>
        <label>
          <span>Upload image</span>
          <input name="imageFile" type="file" accept="image/*" required={!product} />
          <small>
            {product ? "Leave empty to keep the current image." : "JPG, PNG or WebP, up to 4 MB."}
          </small>
        </label>
        {product && <input type="hidden" name="imageUrl" value={product.imageUrl} />}
        <label className="full-width">
          <span>Description</span>
          <textarea name="description" rows={5} defaultValue={product?.description} required maxLength={500} />
        </label>
        <label className="checkbox-label">
          <input name="isFeatured" type="checkbox" defaultChecked={product?.isFeatured} />
          <span>Featured / trending product</span>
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
