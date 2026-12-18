"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Phone, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useOrder } from "@/context/OrderContext";
import { useSmoothScroll, type SectionId } from "@/context/SmoothScrollContext";
import { getOpenStatus } from "@/lib/hours";
import { BUSINESS, NAV_LINKS } from "@/lib/site-data";
import { buildQuickWhatsAppUrl } from "@/lib/whatsapp";

export function MobileMenu() {
  const { isMobileMenuOpen, setIsMobileMenuOpen } = useOrder();
  const { activeSection, scrollToSection } = useSmoothScroll();
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const [openStatus, setOpenStatus] = useState<{
    isOpen: boolean;
    label: string;
  } | null>(null);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const status = getOpenStatus();
    setOpenStatus({ isOpen: status.isOpen, label: status.label });

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        return;
      }
      if (event.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      prevFocusRef.current?.focus();
    };
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);

  const handleNavClick = (id: SectionId) => {
    setIsMobileMenuOpen(false);
    window.setTimeout(() => {
      scrollToSection(id);
    }, 80);
  };

  const telHref = `tel:${BUSINESS.phone.replace(/\s+/g, "")}`;

  return (
    <AnimatePresence>
      {isMobileMenuOpen ? (
        <>
          <motion.div
            key="mobile-menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 z-[200] bg-char/80 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            ref={drawerRef}
            key="mobile-menu-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            data-lenis-prevent
            initial={shouldReduceMotion ? { x: 0 } : { x: "100%" }}
            animate={{ x: 0 }}
            exit={shouldReduceMotion ? { x: 0 } : { x: "100%" }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
            }
            className="fixed top-0 right-0 bottom-0 z-[210] flex w-[85vw] max-w-sm flex-col justify-between overflow-y-auto border-l-2 border-cream/15 bg-ash p-6 shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-cream/10 pb-5">
                <BrandLogo size="sm" />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-cream/25 text-cream transition-colors hover:border-crunch hover:text-crunch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              {openStatus ? (
                <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-char px-3.5 py-1.5 text-xs font-medium text-cream">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      openStatus.isOpen ? "bg-leaf" : "bg-chilli"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{openStatus.label}</span>
                </div>
              ) : null}

              <nav aria-label="Mobile links" className="mt-6 flex flex-col gap-2">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => handleNavClick(link.id as SectionId)}
                      className={`flex min-h-[48px] cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left font-display text-2xl uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                        isActive
                          ? "bg-crunch text-char"
                          : "text-cream hover:bg-char/70 hover:text-gold"
                      }`}
                    >
                      <span>{link.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-cream/10 pt-5">
              <a
                href={buildQuickWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-crunch px-5 py-3 font-display text-base uppercase tracking-wide text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <WhatsAppIcon size={18} />
                <span>Order on WhatsApp</span>
              </a>
              <a
                href={telHref}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-cream px-5 py-3 font-display text-base uppercase tracking-wide text-cream transition-colors hover:bg-cream hover:text-char focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <Phone size={18} aria-hidden="true" />
                <span>Call {BUSINESS.phone}</span>
              </a>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
