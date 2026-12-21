import Link from "next/link";
import { notFound } from "next/navigation";
import AddToBag from "@/app/components/AddToBag";
import ProductCard from "@/app/components/ProductCard";
import ProductGallery from "@/app/components/ProductGallery";
import { getProduct, getProducts } from "@/lib/products";

export const instant = false;

const WHATSAPP = "917358670337";

const PROMISES = [
  { icon: "✦", title: "Premium finish", text: "Polished to shine" },
  { icon: "♡", title: "Gift ready", text: "Elegant packaging" },
  { icon: "✓", title: "Secure order", text: "Safe & simple" },
];

export default async function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(Number(id));
  if (!product) notFound();

  const related = (await getProducts())
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 3);
  const categoryHref = `/catalog?category=${encodeURIComponent(product.category)}`;
  const whatsappText = encodeURIComponent(
    `Hi Crown of Grace! I'd like to order "${product.name}" (₹${product.price.toLocaleString("en-IN")}).`,
  );

  return (
    <>
      <section className="pdp">
        <div className="pdp-topbar">
        <Link className="pdp-back" href={categoryHref} aria-label={`Back to ${product.category}`} title={`Back to ${product.category}`}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5" /><path d="m12 19-7-7 7-7" />
          </svg>
        </Link>
        <nav className="breadcrumb pdp-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span>
          <Link href="/catalog">Shop</Link><span aria-hidden="true">/</span>
          <Link href={categoryHref}>{product.category}</Link><span aria-hidden="true">/</span>
          <span>{product.name}</span>
        </nav>
        </div>

        <div className="pdp-grid">
          <div className="pdp-media">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="pdp-info">
            <div className="pdp-tags">
              <span className="eyebrow">{product.category}</span>
              {product.isFeatured && <span className="pdp-badge">✦ Trending</span>}
            </div>
            <h1>{product.name}</h1>
            <p className="pdp-price">
              ₹{product.price.toLocaleString("en-IN")}
              <small>Inclusive of all taxes</small>
            </p>
            <p className="pdp-description">{product.description}</p>

            <div className="pdp-actions">
              <AddToBag product={product} className="button button-primary pdp-add" />
              <a
                className="button pdp-whatsapp"
                href={`https://wa.me/${WHATSAPP}?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
                </svg>
                Order on WhatsApp
              </a>
            </div>

            <ul className="pdp-promises">
              {PROMISES.map((item) => (
                <li key={item.title}>
                  <span aria-hidden="true">{item.icon}</span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </li>
              ))}
            </ul>

            <details className="pdp-details" open>
              <summary>Details</summary>
              <ul>
                <li>Category: {product.category}</li>
                <li>Premium polished finish</li>
                <li>Carefully selected for gifting</li>
              </ul>
            </details>
            <details className="pdp-details">
              <summary>Care &amp; delivery</summary>
              <ul>
                <li>Keep away from water, perfume and lotions.</li>
                <li>Store in a soft pouch to protect the shine.</li>
                <li>Message us on WhatsApp for delivery details.</li>
              </ul>
            </details>          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section pdp-related">
          <div className="section-heading">
            <div>
              <span className="eyebrow">You may also love</span>
              <h2>More {product.category}</h2>
            </div>
            <Link href={categoryHref}>View all →</Link>
          </div>
          <div className="product-grid">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </>
  );
}
