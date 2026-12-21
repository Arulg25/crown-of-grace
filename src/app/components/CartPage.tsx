"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/components/CartProvider";

export default function CartPage() {
  const { cart, cartTotal, removeFromCart, updateQuantity } = useCart();

  if (cart.length === 0) {
    return (
      <section className="cart-section">
        <div className="empty-state">
          <h2>Your bag is empty</h2>
          <p>Discover graceful pieces made for you.</p>
          <Link className="button button-primary" href="/catalog">Start shopping</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-section">
      <div className="section-heading">
        <div><span className="eyebrow">Your selection</span><h1>Shopping bag</h1></div>
      </div>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <article className="cart-item" key={item.id}>
              <Image src={item.imageUrl} alt={item.name} width={120} height={120} />
              <div>
                <h2>{item.name}</h2>
                <p>₹{item.price.toLocaleString("en-IN")}</p>
                <label className="quantity-form">
                  Qty
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={item.quantity}
                    onChange={(event) => updateQuantity(item.id, Number(event.target.value))}
                  />
                </label>
              </div>
              <button className="remove-button" type="button" onClick={() => removeFromCart(item.id)}>
                Remove
              </button>
            </article>
          ))}
        </div>
        <aside className="order-summary">
          <h2>Order summary</h2>
          <div><span>Subtotal</span><strong>₹{cartTotal.toLocaleString("en-IN")}</strong></div>
          <div><span>Delivery</span><strong>Calculated at checkout</strong></div>
          <div className="summary-total"><span>Total</span><strong>₹{cartTotal.toLocaleString("en-IN")}</strong></div>
          <Link className="button button-primary" href="/checkout">Proceed to checkout</Link>
        </aside>
      </div>
    </section>
  );
}
