"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { FoodImage } from "@/components/ui/FoodImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useSmoothScroll } from "@/context/SmoothScrollContext";
import {
  gsap,
  isReducedMotionPreferred,
  registerGsapPlugins,
} from "@/lib/gsap";
import { GALLERY_TILES, type GalleryCategory } from "@/lib/site-data";

type GalleryFilter = "all" | GalleryCategory;

const FILTER_TABS: Array<{ id: GalleryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "food", label: "Food" },
  { id: "shop", label: "Shop" },
  { id: "games", label: "Fun Games" },
];

export function GallerySection() {
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const { stopScroll, startScroll } = useSmoothScroll();

  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const visibleTiles = useMemo(() => {
    if (filter === "all") return GALLERY_TILES;
    return GALLERY_TILES.filter((tile) => tile.category === filter);
  }, [filter]);

  // GSAP ScrollTrigger reveal per tile on initial entry
  useEffect(() => {
    registerGsapPlugins();
    if (isReducedMotionPreferred() || !gridRef.current) return;

    const ctx = gsap.context(() => {
      const tiles = gridRef.current?.querySelectorAll("[data-gallery-tile]");
      if (!tiles || tiles.length === 0) return;

      gsap.fromTo(
        tiles,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const prevTile = useCallback(() => {
    setLightboxIndex((cur) => {
      if (cur === null || visibleTiles.length === 0) return null;
      return (cur - 1 + visibleTiles.length) % visibleTiles.length;
    });
  }, [visibleTiles.length]);

  const nextTile = useCallback(() => {
    setLightboxIndex((cur) => {
      if (cur === null || visibleTiles.length === 0) return null;
      return (cur + 1) % visibleTiles.length;
    });
  }, [visibleTiles.length]);

  // Lightbox keyboard, focus, and Lenis pause management
  useEffect(() => {
    if (lightboxIndex === null) {
      startScroll();
      return;
    }

    prevFocusRef.current = document.activeElement as HTMLElement | null;
    stopScroll();
    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        prevTile();
      } else if (event.key === "ArrowRight") {
        nextTile();
      } else if (event.key === "Tab" && lightboxRef.current) {
        const focusables = Array.from(
          lightboxRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      startScroll();
      prevFocusRef.current?.focus();
    };
  }, [lightboxIndex, closeLightbox, prevTile, nextTile, stopScroll, startScroll]);

  const activeTile =
    lightboxIndex !== null ? visibleTiles[lightboxIndex] ?? null : null;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="scroll-mt-16 bg-ash py-16 text-cream lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Gallery"
            title="Crunch in Pictures"
            theme="dark"
          />

          <div
            role="tablist"
            aria-label="Filter gallery photos"
            className="flex flex-wrap gap-2"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setFilter(tab.id);
                    setLightboxIndex(null);
                  }}
                  className={`relative min-h-[40px] cursor-pointer px-4 py-2 font-display text-sm uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                    isActive ? "text-gold" : "text-cream/75 hover:text-cream"
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="gallery-underline"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                      }
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-1 rounded-full bg-crunch"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Masonry via CSS columns */}
        <div ref={gridRef} className="mt-10 columns-2 gap-4 lg:columns-3">
          {visibleTiles.map((tile, idx) => (
            <motion.div
              key={tile.id}
              data-gallery-tile
              layout={!shouldReduceMotion}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
              }
              className="mb-4 break-inside-avoid"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Open ${tile.label} in lightbox`}
                className="group block w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-cream/20 bg-char text-left shadow-[6px_6px_0_#FF6A1A] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[8px_8px_0_#FF6A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <div className={`relative w-full overflow-hidden ${tile.aspect}`}>
                  <FoodImage
                    src={tile.src}
                    alt={tile.label}
                    width={tile.aspect === "aspect-square" ? 800 : tile.aspect === "aspect-[4/5]" ? 800 : 750}
                    height={tile.aspect === "aspect-square" ? 800 : 1000}
                    fallbackEmoji={tile.emoji}
                    fallbackLabel={tile.label}
                    fallbackGradient="bg-gradient-to-br from-crunch via-gold to-char"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="border-t border-cream/10 px-3.5 py-2.5">
                  <p className="font-display text-sm uppercase tracking-wide text-cream sm:text-base">
                    {tile.label}
                  </p>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {activeTile && lightboxIndex !== null ? (
          <motion.div
            ref={lightboxRef}
            key="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeTile.label}
            data-lenis-prevent
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            onClick={closeLightbox}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              const endX = e.changedTouches[0]?.clientX;
              touchStartXRef.current = null;
              if (startX === null || endX === undefined) return;
              const diff = endX - startX;
              if (diff > 45) prevTile();
              else if (diff < -45) nextTile();
            }}
            className="fixed inset-0 z-[220] flex flex-col items-center justify-center bg-char/95 p-4 backdrop-blur-sm sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-3xl flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-display text-lg uppercase tracking-wider text-gold">
                  {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                  {String(visibleTiles.length).padStart(2, "0")}
                </span>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close lightbox"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-cream/30 bg-ash text-cream transition-colors hover:border-crunch hover:text-crunch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border-2 border-cream/20 bg-ash">
                <div className="max-h-[70svh] w-full overflow-hidden">
                  <FoodImage
                    key={activeTile.id}
                    src={activeTile.src}
                    alt={activeTile.label}
                    width={activeTile.aspect === "aspect-square" ? 800 : activeTile.aspect === "aspect-[4/5]" ? 800 : 750}
                    height={activeTile.aspect === "aspect-square" ? 800 : 1000}
                    fallbackEmoji={activeTile.emoji}
                    fallbackLabel={activeTile.label}
                    fallbackGradient="bg-gradient-to-br from-crunch via-gold to-char"
                    className="mx-auto max-h-[70svh] w-auto object-contain"
                  />
                </div>

                {visibleTiles.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={prevTile}
                      aria-label="Previous photo"
                      className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-cream/30 bg-char/85 text-cream transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
                    >
                      <ChevronLeft size={22} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={nextTile}
                      aria-label="Next photo"
                      className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-cream/30 bg-char/85 text-cream transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
                    >
                      <ChevronRight size={22} aria-hidden="true" />
                    </button>
                  </>
                ) : null}
              </div>

              <div className="text-center">
                <p className="font-display text-xl uppercase tracking-wide text-cream">
                  {activeTile.label}
                </p>
                <p className="mt-1 text-sm text-cream/80">
                  {activeTile.caption}
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
