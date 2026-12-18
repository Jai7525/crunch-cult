"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useSmoothScroll, type SectionId } from "@/context/SmoothScrollContext";
import { BUSINESS, NAV_LINKS } from "@/lib/site-data";
import { buildQuickWhatsAppUrl } from "@/lib/whatsapp";

export function FooterSection() {
  const { scrollToSection } = useSmoothScroll();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.footer
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
      className="border-t border-cream/10 bg-char text-cream"
    >
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:px-8 lg:pb-10">
        {/* Tier 1 */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-cream/10 pb-8 sm:flex-row sm:items-center">
          <div>
            <BrandLogo size="lg" />
            <p className="mt-2 text-sm text-cream/80">{BUSINESS.tagline}</p>
          </div>

          <a
            href={buildQuickWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-crunch px-6 py-3 font-display text-base uppercase tracking-wide text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <WhatsAppIcon size={18} />
            <span>Order on WhatsApp</span>
          </a>
        </div>

        {/* Tier 2 */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 py-6">
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id as SectionId)}
                className="min-h-[40px] cursor-pointer text-xs font-bold uppercase tracking-[0.18em] text-cream/80 transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection("home")}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-cream/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-cream transition-colors hover:border-crunch hover:text-crunch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span>Back to Top</span>
            <ArrowUp size={14} aria-hidden="true" />
          </button>
        </div>

        {/* Tier 3 */}
        <div className="pt-8">
          <p
            aria-hidden="true"
            className="overflow-hidden font-display text-[16vw] leading-[0.85] uppercase tracking-tight text-cream/[0.07] select-none lg:text-[12rem]"
          >
            CRUNCH CULT
          </p>
          <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-cream/70 sm:flex-row sm:items-center">
            <p>© 2026 CRUNCH CULT.</p>
            <p>Demo website. Phone number and prices are placeholders.</p>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
