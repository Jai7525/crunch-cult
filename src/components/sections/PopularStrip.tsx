"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { FoodImage } from "@/components/ui/FoodImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VegDot } from "@/components/ui/VegDot";
import { useOrder } from "@/context/OrderContext";
import { useSmoothScroll } from "@/context/SmoothScrollContext";
import { formatINR } from "@/lib/format";
import { MENU_ITEMS, POPULAR_SHOWCASE } from "@/lib/menu-data";

export function PopularStrip() {
  const { addItem, setActiveCategory } = useOrder();
  const { scrollToSection } = useSmoothScroll();
  const shouldReduceMotion = useReducedMotion();

  const cards = POPULAR_SHOWCASE.flatMap((entry) => {
    const item = MENU_ITEMS.find((m) => m.id === entry.itemId);
    if (!item) return [];
    return [{ ...entry, item }];
  });

  return (
    <section className="bg-cream py-16 text-char lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Most loved" title="Popular Right Now" />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {cards.map(({ item, displayTitle, emoji, image }, idx) => (
            <motion.div
              key={item.id}
              initial={
                shouldReduceMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 24 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.6,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-char bg-cream text-char shadow-[6px_6px_0_#141210] transition-all duration-150 hover:-translate-y-1 hover:shadow-[8px_8px_0_#141210]"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(item.category);
                  scrollToSection("menu");
                }}
                className="flex flex-1 cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crunch"
              >
                <div className="relative aspect-square w-full overflow-hidden border-b-2 border-char bg-ash">
                  <FoodImage
                    src={image}
                    alt={displayTitle}
                    width={800}
                    height={800}
                    fallbackEmoji={emoji}
                    fallbackLabel={displayTitle}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg uppercase leading-tight tracking-tight text-char sm:text-xl">
                      {displayTitle}
                    </h3>
                    <VegDot isVeg={item.isVeg} className="mt-0.5" />
                  </div>
                  <p className="mt-3 font-sans text-base font-bold text-char">
                    {formatINR(item.price)}
                  </p>
                </div>
              </button>

              <motion.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 1.2 }}
                onClick={() =>
                  addItem({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    isVeg: item.isVeg,
                  })
                }
                aria-label={`Add ${item.name} to order`}
                className="absolute right-3 bottom-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-char bg-crunch text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-char"
              >
                <Plus size={18} strokeWidth={2.75} aria-hidden="true" />
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
