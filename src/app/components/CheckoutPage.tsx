"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/app/components/CartProvider";
import { placeOrderAction } from "@/app/order-actions";
import { orderSummary, rupees, whatsappLink, type OrderCustomer } from "@/lib/shop";

type Confirmed = { orderNumber: string; name: string; whatsappUrl: string; emailed: boolean };

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  if (confirmed) {
    return (
      <section className="confirmation-section">
        <div className="confirmation-card">
          <span className="confirmation-icon">✓</span>
          <span className="eyebrow">Order {confirmed.orderNumber}</span>
          <h1>Thank you, {confirmed.name}!</h1>
          <p>
            Your order has opened in WhatsApp. <strong>Tap Send in WhatsApp</strong> so it reaches us,
            and we will confirm delivery and payment there.
          </p>
          <div className="confirm-buttons">
            <a className="button pdp-whatsapp" href={confirmed.whatsappUrl} target="_blank" rel="noreferrer">
              Open WhatsApp again
            </a>
            <Link className="button button-ghost" href="/catalog">Continue shopping</Link>
          </div>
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

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customer = Object.fromEntries(
      ["customerName", "email", "phone", "city", "pincode", "address"].map((key) => [key, String(form.get(key) ?? "").trim()]),
    ) as OrderCustomer;
    const orderNumber = `COG-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    const whatsappUrl = whatsappLink(orderSummary(orderNumber, customer, cart));

    // 1. WhatsApp first. Opened straight from the click so phones and
    //    browsers do not block it.
    window.open(whatsappUrl, "_blank", "noopener");

    // 2. Then email the order to the shop.
    setSending(true);
    setError("");
    const result = await placeOrderAction(
      orderNumber,
      customer,
      cart.map((item) => ({ id: item.id, quantity: item.quantity })),
    ).catch(() => ({ ok: true as const, emailed: false }));
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    clearCart();
    setConfirmed({ orderNumber, name: customer.customerName, whatsappUrl, emailed: result.emailed });
  }

  return (
    <section className="checkout-section">
      <div className="form-heading">
        <span className="eyebrow">Secure checkout</span>
        <h1>Delivery details</h1>
      </div>
      <form className="checkout-form" onSubmit={submitOrder}>
        <div className="form-grid">
          <label><span>Full name</span><input name="customerName" required maxLength={80} autoComplete="name" /></label>
          <label><span>Email</span><input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
          <label><span>Phone</span><input name="phone" type="tel" required maxLength={20} autoComplete="tel" /></label>
          <label><span>City</span><input name="city" required maxLength={60} autoComplete="address-level2" /></label>
          <label><span>Pincode</span><input name="pincode" required maxLength={10} inputMode="numeric" autoComplete="postal-code" /></label>
          <label className="full-width"><span>Delivery address</span><textarea name="address" rows={4} required maxLength={400} autoComplete="street-address" /></label>
        </div>
        <div className="checkout-total">
          <span>{cart.reduce((n, item) => n + item.quantity, 0)} item(s)</span>
          <strong>Total {rupees(cartTotal)}</strong>
        </div>
        {error && <p className="bulk-message error" role="alert">{error}</p>}
        <button className="button pdp-whatsapp checkout-submit" type="submit" disabled={sending}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
          </svg>
          {sending ? "Placing order…" : "Place order on WhatsApp"}
        </button>
        <small className="checkout-note">Your order opens in WhatsApp; tap Send there. A copy is also emailed to us.</small>
      </form>
    </section>
  );
}
