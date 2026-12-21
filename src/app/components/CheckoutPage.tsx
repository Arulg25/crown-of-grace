"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/app/components/CartProvider";

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const [confirmed, setConfirmed] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [customerName, setCustomerName] = useState("");

  if (confirmed) {
    return (
      <section className="confirmation-section">
        <div className="confirmation-card">
          <span className="confirmation-icon">✓</span>
          <span className="eyebrow">Order received</span>
          <h1>Thank you, {customerName}!</h1>
          <p>
            Your order request <strong>{orderNumber}</strong> has been received.
            We will contact you to confirm delivery and payment.
          </p>
          <Link className="button button-primary" href="/catalog">Continue shopping</Link>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="checkout-section">
        <div className="empty-state">
          <h2>Your bag is empty</h2>
          <Link className="button button-primary" href="/catalog">Start shopping</Link>
        </div>
      </section>
    );
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setCustomerName(String(form.get("customerName") ?? ""));
    setOrderNumber(`COG-${Math.random().toString(36).slice(2, 10).toUpperCase()}`);
    clearCart();
    setConfirmed(true);
  }

  return (
    <section className="checkout-section">
      <div className="form-heading">
        <span className="eyebrow">Secure checkout</span>
        <h1>Delivery details</h1>
      </div>
      <form className="checkout-form" onSubmit={submitOrder}>
        <div className="form-grid">
          <label><span>Full name</span><input name="customerName" required /></label>
          <label><span>Email</span><input name="email" type="email" required /></label>
          <label><span>Phone</span><input name="phone" type="tel" required /></label>
          <label><span>City</span><input name="city" required /></label>
          <label><span>Pincode</span><input name="pincode" required /></label>
          <label className="full-width"><span>Delivery address</span><textarea name="address" rows={4} required /></label>
        </div>
        <button className="button button-primary" type="submit">Place order request</button>
      </form>
    </section>
  );
}
