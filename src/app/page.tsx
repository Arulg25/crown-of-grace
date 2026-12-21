import Link from "next/link";
import ProductCard from "@/app/components/ProductCard";
import { getProducts } from "@/lib/products";

export default async function Home() {
  const featured = (await getProducts()).filter((product) => product.isFeatured);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">A celebration of grace</span>
          <h1>
            Wear your <em>grace.</em>
          </h1>
          <p>
            Discover trending chains, graceful Kamalan pieces and elegant
            bangles designed for every beautiful moment.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/catalog">
              Shop the collection
            </Link>
            <Link className="button button-ghost" href="/catalog?category=Bangles">
              Explore bangles
            </Link>
          </div>
        </div>
        <div className="hero-art" aria-label="Crown of Grace jewelry collection">
          <div className="hero-ring" />
          <div className="hero-card hero-card-one">
            <span>✦</span>
            <small>Handpicked</small>
            <strong>Bridal Grace</strong>
          </div>
          <div className="hero-card hero-card-two">
            <span>♕</span>
            <small>New Collection</small>
            <strong>Royal Pearl</strong>
          </div>
        </div>
      </section>

      <section className="category-strip" aria-label="Shop categories">
        <Link href="/catalog?category=Chains">
          <span>01</span><strong>Chains</strong><small>Timeless shine</small>
        </Link>
        <Link href="/catalog?category=Kamalan">
          <span>02</span><strong>Kamalan</strong><small>Royal detail</small>
        </Link>
        <Link href="/catalog?category=Bangles">
          <span>03</span><strong>Bangles</strong><small>Everyday sparkle</small>
        </Link>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Trending now</span>
            <h2>Featured pieces</h2>
          </div>
          <Link href="/catalog">View all pieces →</Link>
        </div>
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="promise">
        <span className="eyebrow">The Crown promise</span>
        <h2>
          Made for the moments
          <br />
          you will remember.
        </h2>
        <div className="promise-grid">
          <div><strong>✦</strong><h3>Curated style</h3><p>Trending pieces selected for elegance and charm.</p></div>
          <div><strong>♕</strong><h3>Graceful finish</h3><p>Beautiful details made to shine in every light.</p></div>
          <div><strong>♡</strong><h3>Made to gift</h3><p>Thoughtful accessories for you or someone special.</p></div>
        </div>
      </section>
    </>
  );
}
