"use client";

import { useEffect, useState } from "react";
import { Menu, Phone, ShoppingBag } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useOrder } from "@/context/OrderContext";
import { useSmoothScroll, type SectionId } from "@/context/SmoothScrollContext";
import { getOpenStatus } from "@/lib/hours";
import { BUSINESS, NAV_LINKS } from "@/lib/site-data";

export function Header() {
  const { totalQty, isMobileMenuOpen, setIsMobileMenuOpen } = useOrder();
  const { activeSection, scrollToSection } = useSmoothScroll();
  const [openStatus, setOpenStatus] = useState<{
    isOpen: boolean;
    label: string;
  } | null>(null);

  useEffect(() => {
    const refresh = () => {
      const status = getOpenStatus();
      setOpenStatus({ isOpen: status.isOpen, label: status.label });
    };
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const telHref = `tel:${BUSINESS.phone.replace(/\s+/g, "")}`;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-cream/10 bg-char/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => scrollToSection("home")}
          className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          title="CRUNCH CULT home"
        >
          <BrandLogo className="text-xl sm:text-2xl" />
          <span className="sr-only"> home</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id as SectionId)}
                className={`cursor-pointer py-2 text-[12px] font-bold uppercase tracking-[0.18em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
                  isActive
                    ? "text-crunch underline underline-offset-8 decoration-2"
                    : "text-cream/85 hover:text-gold"
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {openStatus ? (
            <div
              className="hidden items-center gap-2 rounded-full border border-cream/15 bg-ash px-3 py-1.5 text-xs font-medium text-cream/90 md:inline-flex whitespace-nowrap"
              title={openStatus.label}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  openStatus.isOpen ? "bg-leaf" : "bg-chilli"
                }`}
                aria-hidden="true"
              />
              <span>{openStatus.label}</span>
            </div>
          ) : null}

          <a
            href={telHref}
            aria-label={`Call ${BUSINESS.name}`}
            className="hidden h-11 w-11 items-center justify-center rounded-full border-2 border-cream/25 text-cream transition-colors hover:border-cream hover:bg-cream hover:text-char focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:inline-flex"
          >
            <Phone size={17} aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => scrollToSection("order")}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-crunch px-3.5 py-1.5 font-display text-sm uppercase tracking-wide text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold whitespace-nowrap sm:min-h-[44px] sm:gap-2 sm:px-4 sm:py-2"
          >
            <ShoppingBag size={16} aria-hidden="true" />
            <span>Order</span>
            {totalQty > 0 ? (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-char px-1.5 font-sans text-xs font-bold text-cream">
                {totalQty}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:border-crunch hover:text-crunch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
