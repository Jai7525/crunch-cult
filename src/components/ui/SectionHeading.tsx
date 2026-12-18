"use client";

import { motion, useReducedMotion } from "framer-motion";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  theme?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  theme = "light",
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const shouldReduceMotion = useReducedMotion();
  const eyebrowColor = theme === "dark" ? "text-gold" : "text-[#C44200]";
  const titleColor = theme === "dark" ? "text-cream" : "text-char";
  const alignment = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <div className={`max-w-2xl ${alignment} ${className}`}>
      <p
        className={`text-xs font-bold uppercase tracking-[0.26em] ${eyebrowColor}`}
      >
        {eyebrow}
      </p>
      <div className="mt-2 overflow-hidden">
        <motion.h2
          initial={
            shouldReduceMotion
              ? { clipPath: "inset(0 0 0% 0)" }
              : { clipPath: "inset(0 0 100% 0)" }
          }
          whileInView={{ clipPath: "inset(0 0 0% 0)" }}
          viewport={{ once: true, amount: "some" }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
          }
          className={`font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[0.95] ${titleColor}`}
        >
          {title}
        </motion.h2>
      </div>
    </div>
  );
}
