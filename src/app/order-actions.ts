"use server";

import { isEmailConfigured, sendEmail } from "@/lib/email";
import { getProducts } from "@/lib/products";
import { orderSummary, rupees, type OrderCustomer, type OrderLine } from "@/lib/shop";

export type OrderResult = { ok: true; emailed: boolean } | { ok: false; error: string };

const LIMITS: Record<keyof OrderCustomer, number> = {
  customerName: 80, email: 120, phone: 20, city: 60, pincode: 10, address: 400,
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Emails a new order to the shop owner. Prices and names come from the store,
// not from the browser, so the email always shows the real amounts.
export async function placeOrderAction(
  orderNumber: string,
  customer: OrderCustomer,
  items: { id: number; quantity: number }[],
): Promise<OrderResult> {
  if (!/^COG-[A-Z0-9]{6,12}$/.test(orderNumber)) return { ok: false, error: "Invalid order number." };
  for (const [field, max] of Object.entries(LIMITS) as [keyof OrderCustomer, number][]) {
    const value = String(customer?.[field] ?? "").trim();
    if (!value || value.length > max) return { ok: false, error: "Please fill in every delivery detail." };
    customer[field] = value;
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    return { ok: false, error: "Your bag is empty." };
  }

  const products = await getProducts();
  const lines: OrderLine[] = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item.id);
    const quantity = Math.trunc(Number(item.quantity));
    if (!product || !(quantity >= 1 && quantity <= 10)) continue;
    lines.push({ name: product.name, price: product.price, quantity });
  }
  if (lines.length === 0) return { ok: false, error: "These products are no longer available." };

  const to = process.env.ORDER_EMAIL || process.env.ADMIN_EMAIL;
  if (!isEmailConfigured() || !to) return { ok: true, emailed: false };

  const text = orderSummary(orderNumber, customer, lines);
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const rows = lines
    .map((l) => `<tr><td style="padding:6px 0">${escapeHtml(l.name)} × ${l.quantity}</td><td style="padding:6px 0;text-align:right">${rupees(l.price * l.quantity)}</td></tr>`)
    .join("");
  const html = `<div style="font-family:Arial,sans-serif;color:#17406b;max-width:520px">
    <h2 style="margin:0 0 4px">New order ${escapeHtml(orderNumber)}</h2>
    <p style="margin:0 0 16px;color:#5f7183">Crown of Grace</p>
    <table style="width:100%;border-collapse:collapse">${rows}
      <tr><td style="padding:10px 0;border-top:1px solid #d6eaf8"><strong>Total</strong></td><td style="padding:10px 0;border-top:1px solid #d6eaf8;text-align:right"><strong>${rupees(total)}</strong></td></tr>
    </table>
    <h3 style="margin:18px 0 6px">Customer</h3>
    <p style="margin:0;line-height:1.7">${escapeHtml(customer.customerName)}<br>${escapeHtml(customer.phone)}<br>${escapeHtml(customer.email)}<br>${escapeHtml(customer.address)}, ${escapeHtml(customer.city)} - ${escapeHtml(customer.pincode)}</p>
  </div>`;

  try {
    await sendEmail({ to, subject: `New order ${orderNumber} - ${rupees(total)}`, html, text });
    return { ok: true, emailed: true };
  } catch (error) {
    console.error("Order email failed", error);
    return { ok: true, emailed: false };
  }
}
