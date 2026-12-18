"use client";

import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useOrder } from "@/context/OrderContext";
import { buildQuickWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppFab() {
  const { isMobileMenuOpen, totalQty } = useOrder();

  if (isMobileMenuOpen) return null;

  const mobileBottomClass =
    totalQty > 0 ? "bottom-[76px] lg:bottom-6" : "bottom-4 lg:bottom-6";

  return (
    <a
      href={buildQuickWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp to place an order"
      className={`fixed right-3.5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-char bg-[#25D366] text-white shadow-[3px_3px_0_#141210] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[5px_5px_0_#141210] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:right-5 sm:h-12 sm:w-12 ${mobileBottomClass}`}
    >
      <WhatsAppIcon size={20} className="sm:h-[22px] sm:w-[22px]" />
    </a>
  );
}
