"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CATEGORIES, MENU_ITEMS } from "@/lib/menu-data";

type StatCounterProps = {
  target: number;
  prefix?: string;
  suffix?: string;
  active: boolean;
  instant: boolean;
};

function StatCounter({
  target,
  prefix = "",
  suffix = "",
  active,
  instant,
}: StatCounterProps) {
  const [value, setValue] = useState(instant ? target : 0);

  useEffect(() => {
    if (instant) {
      setValue(target);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const duration = 900;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, instant, target]);

  return (
    <span>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

export function IntroStrip() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stats = [
    { target: 29, prefix: "₹", suffix: "", label: "Starts at" },
    { target: CATEGORIES.length, prefix: "", suffix: "", label: "Categories" },
    {
      target: MENU_ITEMS.length,
      prefix: "",
      suffix: "+",
      label: "Items on the menu",
    },
  ];

  return (
    <section
      ref={containerRef}
      className="border-y-2 border-char bg-cream py-14 text-char lg:py-20"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-6">
          <h2 className="font-display text-4xl uppercase tracking-tight text-char sm:text-5xl">
            Hot. Crispy. Cult.
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-char/85 sm:text-lg">
            Every piece is marinated, double-coated and fried to order. Grab it
            hot and go.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:col-span-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border-2 border-char bg-cream p-4 text-center shadow-[6px_6px_0_#141210] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[8px_8px_0_#141210] sm:p-5"
            >
              <p className="font-display text-3xl uppercase leading-none tracking-tight text-[#C44200] sm:text-4xl lg:text-5xl">
                <StatCounter
                  target={stat.target}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  active={hasEntered}
                  instant={Boolean(shouldReduceMotion)}
                />
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wide text-char/80 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
