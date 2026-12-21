// Shop contact details, shared by the footer, product page and checkout.
export const WHATSAPP_NUMBER = "917358670337";
export const WHATSAPP_DISPLAY = "+91 73586 70337";
export const ADDRESS_LINES = ["4/12 Kandasamy Nagar, Poonamallee", "Chennai 600056"];

export function whatsappLink(text?: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export type OrderCustomer = {
  customerName: string;
  email: string;
  phone: string;
  city: string;
  pincode: string;
  address: string;
};

export type OrderLine = { name: string; price: number; quantity: number };

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/** The plain-text order summary used for both the WhatsApp message and the email. */
export function orderSummary(orderNumber: string, customer: OrderCustomer, lines: OrderLine[]) {
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  return [
    `New order ${orderNumber} - Crown of Grace`,
    "",
    ...lines.map((line, i) => `${i + 1}. ${line.name} x ${line.quantity} = ${rupees(line.price * line.quantity)}`),
    "",
    `Total: ${rupees(total)}`,
    "",
    `Name: ${customer.customerName}`,
    `Phone: ${customer.phone}`,
    `Email: ${customer.email}`,
    `Address: ${customer.address}, ${customer.city} - ${customer.pincode}`,
  ].join("\n");
}
