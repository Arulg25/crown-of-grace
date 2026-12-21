import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <span className="footer-crown">♕</span>
        <h2>Crown of Grace</h2>
        <p>Graceful accessories for every beautiful moment.</p>
      </div>
      <div>
        <strong>Shop</strong>
        <Link href="/catalog?category=Chains">Chains</Link>
        <Link href="/catalog?category=Earrings">Earrings</Link>
        <Link href="/catalog?category=Bangles">Bangles</Link>
      </div>
      <div>
        <strong>Contact</strong>
        <p>Instagram @Crown_of_grace</p>
        <p>Online orders welcome</p>
      </div>
    </footer>
  );
}
