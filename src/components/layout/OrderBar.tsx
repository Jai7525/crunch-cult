"use client";

import { ShoppingBag } from "lucide-react";
import { useOrder } from "@/context/OrderContext";
import { useSmoothScroll } from "@/context/SmoothScrollContext";
import { formatINR } from "@/lib/format";

export function OrderBar() {
  const { totalQty, subtotal } = useOrder();
  const { scrollToSection } = useSmoothScroll();

  if (totalQty <= 0) return null;

  const itemLabel = totalQty === 1 ? "1 item" : `${totalQty} items`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-char bg-crunch px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
      <button
        type="button"
        onClick={() => scrollToSection("order")}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-full bg-char px-5 py-2.5 text-cream shadow-[3px_3px_0_#FFF4E3] transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <span className="inline-flex items-center gap-2 font-sans text-sm font-bold">
          <ShoppingBag size={16} className="text-gold" aria-hidden="true" />
          <span>
            View order · {itemLabel} · {formatINR(subtotal)}
          </span>
        </span>
        <span className="font-display text-sm uppercase tracking-wide text-gold">
          Checkout →
        </span>
      </button>
    </div>
  );
}
