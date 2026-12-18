import { formatINR } from "./format";
import { BUSINESS } from "./site-data";

export type OrderLine = {
  id: string;
  name: string;
  price: number;
  qty: number;
  isVeg: boolean;
};

export function buildOrderMessage(params: {
  name: string;
  pickup: string;
  items: OrderLine[];
  subtotal: number;
  notes?: string;
}): string {
  const lines = [
    "Hi CRUNCH CULT! I'd like to place a takeaway order.",
    `Name: ${params.name.trim()}`,
    `Pickup: ${params.pickup}`,
    "Order:",
    ...params.items.map(
      (item) => `${item.qty}x ${item.name} — ${formatINR(item.price * item.qty)}`
    ),
    `Total: ${formatINR(params.subtotal)}`,
  ];

  const trimmedNotes = params.notes?.trim();
  if (trimmedNotes) {
    lines.push(`Notes: ${trimmedNotes}`);
  }

  return lines.join("\n");
}

export function buildOrderWhatsAppUrl(params: {
  name: string;
  pickup: string;
  items: OrderLine[];
  subtotal: number;
  notes?: string;
}): string {
  const text = buildOrderMessage(params);
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function buildQuickWhatsAppUrl(
  message: string = "Hi CRUNCH CULT, I want to place an order."
): string {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
}
