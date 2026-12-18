"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { FoodImage } from "@/components/ui/FoodImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VegDot } from "@/components/ui/VegDot";
import { useOrder } from "@/context/OrderContext";
import { formatINR } from "@/lib/format";
import { CATEGORIES, MENU_ITEMS, type Category } from "@/lib/menu-data";

type DietFilter = "all" | "veg" | "non-veg";

const CHIP_SHORT_LABEL: Record<Category, string> = {
  burgers: "Burgers",
  sandwiches: "Sandwich",
  chicken: "Chicken",
  shakes: "Shakes",
  combos: "Combos",
  games: "Games",
};

function normalizeDelta180(delta: number): number {
  let d = ((delta % 360) + 540) % 360 - 180;
  if (d === -180) d = 180;
  return d;
}

function shortestTargetAngle(currentDeg: number, desiredBaseDeg: number): number {
  return currentDeg + normalizeDelta180(desiredBaseDeg - currentDeg);
}

function categoryFromAngle(deg: number): Category {
  const stepIndex = Math.round(deg / 60);
  const idx = (((-stepIndex) % CATEGORIES.length) + CATEGORIES.length) % CATEGORIES.length;
  return CATEGORIES[idx].id;
}

type DesktopDialChipProps = {
  cat: (typeof CATEGORIES)[number];
  isActive: boolean;
  displayAngle: MotionValue<number>;
  radiusPct: number;
  onSelect: (id: Category) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
};

function DesktopDialChip({
  cat,
  isActive,
  displayAngle,
  radiusPct,
  onSelect,
  buttonRef,
}: DesktopDialChipProps) {
  const counterRotate = useTransform(displayAngle, (v) => -(v + cat.angle));

  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{
        transform: `rotate(${cat.angle}deg) translateY(-${radiusPct}%)`,
      }}
    >
      <motion.div style={{ rotate: counterRotate }}>
        <button
          ref={buttonRef}
          type="button"
          role="radio"
          aria-checked={isActive}
          aria-label={cat.label}
          onClick={() => onSelect(cat.id as Category)}
          className={`pointer-events-auto flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-full border-2 text-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:h-[72px] lg:w-[72px] ${
            isActive
              ? "scale-110 border-cream bg-crunch text-char shadow-[0_0_24px_rgba(255,106,26,0.5)]"
              : "border-cream/25 bg-ash text-cream hover:border-gold"
          }`}
        >
          <span className="text-xl leading-none lg:text-2xl" aria-hidden="true">
            {cat.icon}
          </span>
          <span className="mt-0.5 max-w-[62px] px-1 text-[9px] font-bold uppercase leading-none tracking-tight">
            {CHIP_SHORT_LABEL[cat.id as Category]}
          </span>
        </button>
      </motion.div>
    </div>
  );
}

type MobileDialChipProps = {
  cat: (typeof CATEGORIES)[number];
  isActive: boolean;
  displayAngle: MotionValue<number>;
  onSelect: (id: Category) => void;
};

function MobileDialChip({
  cat,
  isActive,
  displayAngle,
  onSelect,
}: MobileDialChipProps) {
  const counterRotate = useTransform(displayAngle, (v) => -(v + cat.angle));

  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{
        transform: `rotate(${cat.angle}deg) translateY(-44%)`,
      }}
    >
      <motion.div style={{ rotate: counterRotate }}>
        <button
          type="button"
          onClick={() => onSelect(cat.id as Category)}
          aria-label={cat.label}
          className={`pointer-events-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 text-xl transition-colors ${
            isActive
              ? "scale-110 border-cream bg-crunch text-char"
              : "border-cream/25 bg-ash text-cream"
          }`}
        >
          <span aria-hidden="true">{cat.icon}</span>
        </button>
      </motion.div>
    </div>
  );
}

export function MenuDial() {
  const { items, activeCategory, setActiveCategory, addItem, updateQty } =
    useOrder();
  const [dietFilter, setDietFilter] = useState<DietFilter>("all");
  const [isDragging, setIsDragging] = useState(false);
  const [poppedItemId, setPoppedItemId] = useState<string | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const desktopDialRef = useRef<HTMLDivElement>(null);
  const desktopChipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isInView = useInView(sectionRef, { amount: 0.15 });

  // Continuous dial rotation (deg)
  const rawAngle = useMotionValue(0);
  const springAngle = useSpring(rawAngle, {
    stiffness: 130,
    damping: 23,
    mass: 1,
  });
  const displayAngle = shouldReduceMotion ? rawAngle : springAngle;

  const suppressClickUntilRef = useRef(0);
  const desktopDragRef = useRef<{
    active: boolean;
    hasMoved: boolean;
    startX: number;
    startY: number;
    startPointerDeg: number;
    startDialDeg: number;
  }>({
    active: false,
    hasMoved: false,
    startX: 0,
    startY: 0,
    startPointerDeg: 0,
    startDialDeg: 0,
  });

  const mobileSwipeRef = useRef<{
    active: boolean;
    hasMoved: boolean;
    startX: number;
    startDialDeg: number;
  }>({
    active: false,
    hasMoved: false,
    startX: 0,
    startDialDeg: 0,
  });

  const activeCategoryObj = useMemo(
    () => CATEGORIES.find((cat) => cat.id === activeCategory) ?? CATEGORIES[0],
    [activeCategory]
  );

  // Animate dial to activeCategory when menu is in view (also handles cross-links from Popular/Marquee)
  useEffect(() => {
    if (!isInView && !shouldReduceMotion) return;
    const desiredBase = -activeCategoryObj.angle;
    const current = rawAngle.get();
    const target = shortestTargetAngle(current, desiredBase);
    if (Math.abs(target - current) < 0.1) return;

    if (shouldReduceMotion) {
      rawAngle.jump(target);
    } else {
      rawAngle.set(target);
    }
  }, [activeCategoryObj.angle, isInView, rawAngle, shouldReduceMotion]);

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      if (item.category !== activeCategory) return false;
      if (dietFilter === "veg") return item.isVeg;
      if (dietFilter === "non-veg") return !item.isVeg;
      return true;
    });
  }, [activeCategory, dietFilter]);

  const qtyById = useMemo(() => {
    const map = new Map<string, number>();
    for (const line of items) {
      map.set(line.id, line.qty);
    }
    return map;
  }, [items]);

  const handleChipSelect = (id: Category) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    setActiveCategory(id);
  };

  const handleDesktopKeyDown = (event: React.KeyboardEvent) => {
    const idx = CATEGORIES.findIndex((c) => c.id === activeCategory);
    if (idx < 0) return;

    let nextIdx: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIdx = (idx + 1) % CATEGORIES.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIdx = (idx - 1 + CATEGORIES.length) % CATEGORIES.length;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      const nextCat = CATEGORIES[nextIdx].id;
      setActiveCategory(nextCat);
      desktopChipRefs.current[nextIdx]?.focus();
    }
  };

  // Desktop ring pointer drag
  const handleDesktopPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!desktopDialRef.current) return;
    const rect = desktopDialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const pointerDeg =
      (Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI;

    desktopDragRef.current = {
      active: true,
      hasMoved: false,
      startX: event.clientX,
      startY: event.clientY,
      startPointerDeg: pointerDeg,
      startDialDeg: rawAngle.get(),
    };
  };

  const handleDesktopPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = desktopDragRef.current;
    if (!drag.active || !desktopDialRef.current) return;

    const dist = Math.hypot(
      event.clientX - drag.startX,
      event.clientY - drag.startY
    );
    if (!drag.hasMoved && dist >= 6) {
      drag.hasMoved = true;
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    if (!drag.hasMoved) return;

    const rect = desktopDialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const pointerDeg =
      (Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI;
    const delta = normalizeDelta180(pointerDeg - drag.startPointerDeg);
    rawAngle.set(drag.startDialDeg + delta);
  };

  const finishDesktopDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = desktopDragRef.current;
    if (!drag.active) return;
    drag.active = false;

    if (drag.hasMoved) {
      setIsDragging(false);
      suppressClickUntilRef.current = Date.now() + 140;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      const snapped = Math.round(rawAngle.get() / 60) * 60;
      if (shouldReduceMotion) {
        rawAngle.jump(snapped);
      } else {
        rawAngle.set(snapped);
      }
      setActiveCategory(categoryFromAngle(snapped));
    }
  };

  // Mobile horizontal swipe (0.4 deg/px)
  const handleMobilePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    mobileSwipeRef.current = {
      active: true,
      hasMoved: false,
      startX: event.clientX,
      startDialDeg: rawAngle.get(),
    };
  };

  const handleMobilePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const swipe = mobileSwipeRef.current;
    if (!swipe.active) return;
    const dx = event.clientX - swipe.startX;

    if (!swipe.hasMoved && Math.abs(dx) >= 6) {
      swipe.hasMoved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    if (!swipe.hasMoved) return;
    rawAngle.set(swipe.startDialDeg + dx * 0.4);
  };

  const finishMobileSwipe = (event: React.PointerEvent<HTMLDivElement>) => {
    const swipe = mobileSwipeRef.current;
    if (!swipe.active) return;
    swipe.active = false;

    if (swipe.hasMoved) {
      suppressClickUntilRef.current = Date.now() + 140;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      const snapped = Math.round(rawAngle.get() / 60) * 60;
      if (shouldReduceMotion) {
        rawAngle.jump(snapped);
      } else {
        rawAngle.set(snapped);
      }
      setActiveCategory(categoryFromAngle(snapped));
    }
  };

  const handleAddWithPop = (item: (typeof MENU_ITEMS)[number]) => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      isVeg: item.isVeg,
    });
    setPoppedItemId(item.id);
    window.setTimeout(() => {
      setPoppedItemId((cur) => (cur === item.id ? null : cur));
    }, 240);
  };

  const liveAnnouncement = `${activeCategoryObj.label}, ${filteredItems.length} ${
    filteredItems.length === 1 ? "item" : "items"
  }`;

  return (
    <section
      ref={sectionRef}
      id="menu"
      className="relative scroll-mt-16 overflow-hidden bg-char py-16 text-cream lg:py-24"
    >
      {/* Subtle orange radial glow behind the dial */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,106,26,0.22)_0%,rgba(20,18,16,0)_65%)]"
      />

      <p aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </p>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="The Menu"
            title="Spin. Pick. Crunch."
            theme="dark"
          />

          {/* Veg / Non-veg / All segmented toggle */}
          <div
            role="group"
            aria-label="Dietary filter"
            className="inline-flex w-fit items-center gap-1 rounded-full border-2 border-cream/20 bg-ash p-1"
          >
            <button
              type="button"
              onClick={() => setDietFilter("all")}
              aria-pressed={dietFilter === "all"}
              className={`min-h-[40px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                dietFilter === "all"
                  ? "bg-crunch text-char"
                  : "text-cream/85 hover:text-cream"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setDietFilter("veg")}
              aria-pressed={dietFilter === "veg"}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                dietFilter === "veg"
                  ? "bg-crunch text-char"
                  : "text-cream/85 hover:text-cream"
              }`}
            >
              <VegDot isVeg decorative />
              <span>Veg</span>
            </button>
            <button
              type="button"
              onClick={() => setDietFilter("non-veg")}
              aria-pressed={dietFilter === "non-veg"}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                dietFilter === "non-veg"
                  ? "bg-crunch text-char"
                  : "text-cream/85 hover:text-cream"
              }`}
            >
              <VegDot isVeg={false} decorative />
              <span>Non-Veg</span>
            </button>
          </div>
        </div>

        {/* Desktop layout (>= 750px) */}
        <div className="mt-12 hidden min-[750px]:grid min-[750px]:grid-cols-12 min-[750px]:items-center min-[750px]:gap-8">
          {/* Left col-span-6: Radial Dial */}
          <div className="min-[750px]:col-span-6 flex justify-center">
            <div
              ref={desktopDialRef}
              onPointerDown={handleDesktopPointerDown}
              onPointerMove={handleDesktopPointerMove}
              onPointerUp={finishDesktopDrag}
              onPointerCancel={finishDesktopDrag}
              className={`relative aspect-square touch-pan-y select-none ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
              style={{ width: "min(560px, 44vw)" }}
            >
              {/* Fixed 12 o'clock gold pointer notch */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-1/2 z-30 -translate-x-1/2"
              >
                <div className="h-0 w-0 border-x-[9px] border-t-[12px] border-x-transparent border-t-gold" />
              </div>

              {/* Rotating dashed outer ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[14%] rounded-full border-2 border-dashed border-cream/25 animate-[spin_40s_linear_infinite] motion-reduce:animate-none"
              />

              {/* Centre plate with AnimatePresence swap */}
              <div className="pointer-events-none absolute inset-[22%] z-10 overflow-hidden rounded-full border-4 border-gold bg-ash shadow-[0_0_80px_rgba(255,106,26,0.35)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCategoryObj.id}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { scale: 0.85, rotate: 12, opacity: 0 }
                    }
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { scale: 0.85, rotate: -12, opacity: 0 }
                    }
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.4,
                            ease: [0.34, 1.56, 0.64, 1],
                          }
                    }
                    className="h-full w-full"
                  >
                    <FoodImage
                      src={`/images/menu/cat-${activeCategoryObj.id}.webp`}
                      alt={activeCategoryObj.label}
                      width={800}
                      height={800}
                      fallbackEmoji={activeCategoryObj.icon}
                      fallbackGradient="bg-[radial-gradient(circle,rgba(255,194,46,0.9)_0%,rgba(255,106,26,0.95)_60%,rgba(20,18,16,1)_100%)]"
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Dial ring with 6 category chips */}
              <motion.div
                role="radiogroup"
                aria-label="Menu categories"
                onKeyDown={handleDesktopKeyDown}
                style={{ rotate: displayAngle }}
                className="absolute inset-0 z-20 will-change-transform"
              >
                {CATEGORIES.map((cat, idx) => (
                  <DesktopDialChip
                    key={cat.id}
                    cat={cat}
                    isActive={cat.id === activeCategory}
                    displayAngle={displayAngle}
                    radiusPct={42}
                    onSelect={handleChipSelect}
                    buttonRef={(el) => {
                      desktopChipRefs.current[idx] = el;
                    }}
                  />
                ))}
              </motion.div>
            </div>
          </div>

          {/* Right col-span-6: Scrollable Item list */}
          <div className="min-[750px]:col-span-6">
            <div className="flex items-baseline justify-between gap-4 border-b-2 border-cream/20 pb-3">
              <h3 className="font-display text-4xl uppercase tracking-tight text-cream">
                {activeCategoryObj.label}
              </h3>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
                {filteredItems.length}{" "}
                {filteredItems.length === 1 ? "item" : "items"}
              </span>
            </div>

            <div
              key={`${activeCategory}-${dietFilter}`}
              data-lenis-prevent
              className="mt-4 max-h-[560px] space-y-2 overflow-y-auto pr-2"
            >
              {filteredItems.length === 0 ? (
                <p className="rounded-2xl border-2 border-cream/15 bg-ash p-6 text-sm text-cream/80">
                  No {dietFilter} items here. Try another category.
                </p>
              ) : (
                filteredItems.map((item, idx) => {
                  const qty = qtyById.get(item.id) ?? 0;
                  const isPopped = poppedItemId === item.id;
                  return (
                    <motion.div
                      key={item.id}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1, x: 0 }
                          : { opacity: 0, x: 20 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.35,
                              delay: idx * 0.04,
                              ease: [0.22, 1, 0.36, 1],
                            }
                      }
                      className="flex items-center justify-between gap-3 rounded-xl border border-cream/10 bg-ash/70 px-4 py-3 transition-colors hover:border-cream/25"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <VegDot isVeg={item.isVeg} />
                        <span className="truncate font-bold text-cream">
                          {item.name}
                        </span>
                        {item.tag ? (
                          <span className="shrink-0 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-char">
                            {item.tag}
                          </span>
                        ) : null}
                        <span
                          aria-hidden="true"
                          className="hidden flex-1 border-b border-dotted border-cream/20 sm:block"
                        />
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-sans text-sm font-bold text-cream">
                          {formatINR(item.price)}
                        </span>

                        {qty > 0 ? (
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-char px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, qty - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-cream hover:bg-ash focus-visible:outline-2 focus-visible:outline-gold"
                            >
                              <Minus size={14} aria-hidden="true" />
                            </button>
                            <span className="min-w-[16px] text-center text-xs font-bold text-cream">
                              {qty}
                            </span>
                            <motion.button
                              type="button"
                              animate={
                                isPopped && !shouldReduceMotion
                                  ? { scale: [1, 1.25, 1] }
                                  : { scale: 1 }
                              }
                              transition={{ duration: 0.2 }}
                              onClick={() => handleAddWithPop(item)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-crunch text-char hover:bg-gold focus-visible:outline-2 focus-visible:outline-gold"
                            >
                              <Plus size={14} aria-hidden="true" />
                            </motion.button>
                          </div>
                        ) : (
                          <motion.button
                            type="button"
                            animate={
                              isPopped && !shouldReduceMotion
                                ? { scale: [1, 1.25, 1] }
                                : { scale: 1 }
                            }
                            transition={{ duration: 0.2 }}
                            onClick={() => handleAddWithPop(item)}
                            aria-label={`Add ${item.name} to order`}
                            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-crunch text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                          >
                            <Plus size={18} strokeWidth={2.75} aria-hidden="true" />
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Mobile layout (<= 749px) */}
        <div className="mt-8 min-[750px]:hidden">
          {/* Semi-circle dial container with horizontal swipe */}
          <div
            onPointerDown={handleMobilePointerDown}
            onPointerMove={handleMobilePointerMove}
            onPointerUp={finishMobileSwipe}
            onPointerCancel={finishMobileSwipe}
            className="relative h-[66vw] w-full touch-pan-y overflow-hidden select-none"
          >
            {/* Fixed 12 o'clock gold pointer notch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[1vw] left-1/2 z-30 -translate-x-1/2"
            >
              <div className="h-0 w-0 border-x-[7px] border-t-[10px] border-x-transparent border-t-gold" />
            </div>

            {/* Centered dial ring wrapper so Framer rotate never overrides -translate-x-1/2 */}
            <div className="absolute top-[8vw] left-1/2 z-20 h-[116vw] w-[116vw] -translate-x-1/2">
              <motion.div
                style={{ rotate: displayAngle }}
                className="h-full w-full will-change-transform"
              >
                {CATEGORIES.map((cat) => (
                  <MobileDialChip
                    key={cat.id}
                    cat={cat}
                    isActive={cat.id === activeCategory}
                    displayAngle={displayAngle}
                    onSelect={handleChipSelect}
                  />
                ))}
              </motion.div>
            </div>

            {/* Centre plate */}
            <div className="pointer-events-none absolute top-[23vw] left-1/2 z-10 h-[40vw] w-[40vw] -translate-x-1/2 overflow-hidden rounded-full border-4 border-gold bg-ash shadow-[0_0_50px_rgba(255,106,26,0.35)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`mobile-${activeCategoryObj.id}`}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { scale: 0.85, rotate: 12, opacity: 0 }
                  }
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { scale: 0.85, rotate: -12, opacity: 0 }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }
                  }
                  className="h-full w-full"
                >
                  <FoodImage
                    src={`/images/menu/cat-${activeCategoryObj.id}.webp`}
                    alt={activeCategoryObj.label}
                    width={800}
                    height={800}
                    fallbackEmoji={activeCategoryObj.icon}
                    fallbackGradient="bg-[radial-gradient(circle,rgba(255,194,46,0.9)_0%,rgba(255,106,26,0.95)_60%,rgba(20,18,16,1)_100%)]"
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <p className="mt-2 text-center font-display text-2xl uppercase tracking-tight text-cream">
            {activeCategoryObj.label}
          </p>

          {/* Horizontal snap chip row */}
          <div className="mt-4 flex snap-x gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id as Category)}
                  className={`inline-flex h-10 shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-gold ${
                    isActive
                      ? "border-crunch bg-crunch text-char"
                      : "border-cream/25 bg-ash text-cream"
                  }`}
                >
                  <span aria-hidden="true">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile item list in normal flow */}
          <div className="mt-5 divide-y divide-cream/10 rounded-2xl border border-cream/15 bg-ash/70 px-4">
            {filteredItems.length === 0 ? (
              <p className="py-6 text-sm text-cream/80">
                No {dietFilter} items here. Try another category.
              </p>
            ) : (
              filteredItems.map((item) => {
                const qty = qtyById.get(item.id) ?? 0;
                const isPopped = poppedItemId === item.id;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <VegDot isVeg={item.isVeg} />
                        <span className="font-bold text-cream">{item.name}</span>
                      </div>
                      {item.tag ? (
                        <span className="mt-1 inline-block rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-char">
                          {item.tag}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-sans text-sm font-bold text-cream">
                        {formatINR(item.price)}
                      </span>
                      {qty > 0 ? (
                        <div className="inline-flex items-center gap-1 rounded-full border border-cream/25 bg-char px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, qty - 1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-cream"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="min-w-[16px] text-center text-xs font-bold text-cream">
                            {qty}
                          </span>
                          <motion.button
                            type="button"
                            animate={
                              isPopped && !shouldReduceMotion
                                ? { scale: [1, 1.25, 1] }
                                : { scale: 1 }
                            }
                            transition={{ duration: 0.2 }}
                            onClick={() => handleAddWithPop(item)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-crunch text-char"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </motion.button>
                        </div>
                      ) : (
                        <motion.button
                          type="button"
                          animate={
                            isPopped && !shouldReduceMotion
                              ? { scale: [1, 1.25, 1] }
                              : { scale: 1 }
                          }
                          transition={{ duration: 0.2 }}
                          onClick={() => handleAddWithPop(item)}
                          aria-label={`Add ${item.name} to order`}
                          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-crunch text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-gold"
                        >
                          <Plus size={18} strokeWidth={2.75} aria-hidden="true" />
                        </motion.button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
