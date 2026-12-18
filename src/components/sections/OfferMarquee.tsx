"use client";

import { Flame } from "lucide-react";
import { useSmoothScroll } from "@/context/SmoothScrollContext";
import { MARQUEE_PHRASES } from "@/lib/site-data";

export function OfferMarquee() {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      aria-label="Specials and menu highlights"
      className="border-y-2 border-char bg-crunch py-3 text-char"
    >
      <button
        type="button"
        onClick={() => scrollToSection("menu")}
        className="group block w-full cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-char"
      >
        <span className="sr-only">Jump to menu: </span>
        {/* Animated marquee (hidden under reduced motion) */}
        <div className="marquee-track flex w-max items-center motion-reduce:hidden">
          {[0, 1, 2].map((copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden={copyIdx > 0}
              className="flex shrink-0 items-center"
            >
              {MARQUEE_PHRASES.map((phrase) => (
                <span
                  key={`${copyIdx}-${phrase}`}
                  className="inline-flex items-center gap-4 px-4 font-display text-lg uppercase tracking-wide text-char"
                >
                  <span>{phrase}</span>
                  <Flame
                    size={16}
                    className="shrink-0 fill-char text-char"
                    aria-hidden="true"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* Reduced motion static centered line */}
        <div className="hidden items-center justify-center gap-3 px-4 text-center font-display text-lg uppercase tracking-wide text-char motion-reduce:flex">
          <span>BURGER COMBO DEALS</span>
          <Flame size={16} className="fill-char text-char" aria-hidden="true" />
          <span>FRIED TO ORDER</span>
        </div>
      </button>
    </section>
  );
}
