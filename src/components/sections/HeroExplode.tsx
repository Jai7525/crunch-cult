"use client";

import { useEffect, useRef, useState } from "react";
import {
  BurgerLayerSvg,
  type BurgerLayerKey,
} from "@/components/ui/BurgerLayerSvg";
import { FoodImage } from "@/components/ui/FoodImage";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useSmoothScroll } from "@/context/SmoothScrollContext";
import {
  gsap,
  isReducedMotionPreferred,
  registerGsapPlugins,
  ScrollTrigger,
} from "@/lib/gsap";
import { buildQuickWhatsAppUrl } from "@/lib/whatsapp";

export type HeroLayerSpec = {
  id: BurgerLayerKey;
  label: string;
  zIndex: number;
  explodedPct: number;
  explodedRotate: number;
  labelSide: "left" | "right";
  labelTopPct: number;
  file: string;
};

export const HERO_LAYERS: HeroLayerSpec[] = [
  {
    id: "top-bun",
    label: "Toasted sesame bun",
    zIndex: 60,
    explodedPct: -0.24,
    explodedRotate: -3,
    labelSide: "right",
    labelTopPct: 5,
    file: "/images/burger/layer-01-top-bun.webp",
  },
  {
    id: "sauce",
    label: "Secret Cult sauce",
    zIndex: 50,
    explodedPct: -0.14,
    explodedRotate: 2,
    labelSide: "left",
    labelTopPct: 22.9,
    file: "/images/burger/layer-02-sauce.webp",
  },
  {
    id: "lettuce-tomato",
    label: "Fresh lettuce & tomato",
    zIndex: 40,
    explodedPct: -0.05,
    explodedRotate: -2,
    labelSide: "right",
    labelTopPct: 39.5,
    file: "/images/burger/layer-03-lettuce-tomato.webp",
  },
  {
    id: "cheese",
    label: "Melted cheese",
    zIndex: 30,
    explodedPct: 0.04,
    explodedRotate: 3,
    labelSide: "left",
    labelTopPct: 59.4,
    file: "/images/burger/layer-04-cheese.webp",
  },
  {
    id: "chicken-patty",
    label: "Golden crunch patty",
    zIndex: 20,
    explodedPct: 0.13,
    explodedRotate: -2,
    labelSide: "right",
    labelTopPct: 76.3,
    file: "/images/burger/layer-05-chicken-patty.webp",
  },
  {
    id: "bottom-bun",
    label: "Soft butter-toasted base",
    zIndex: 10,
    explodedPct: 0.24,
    explodedRotate: 2,
    labelSide: "left",
    labelTopPct: 97.2,
    file: "/images/burger/layer-06-bottom-bun.webp",
  },
];

export function HeroExplode() {
  const { scrollToSection } = useSmoothScroll();
  const [reducedMotion, setReducedMotion] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const bgWordRef = useRef<HTMLDivElement>(null);
  const topCopyRef = useRef<HTMLParagraphElement>(null);
  const ctaRowRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLParagraphElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const labelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const leaderRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    registerGsapPlugins();
    const isReduced = isReducedMotionPreferred();
    setReducedMotion(isReduced);

    if (!rootRef.current || !stageRef.current || !stackRef.current) return;

    if (isReduced) {
      const h = stackRef.current.clientHeight || 480;
      gsap.set(stackRef.current, { scale: 1.06, opacity: 1 });
      if (bgWordRef.current) {
        gsap.set(bgWordRef.current, { yPercent: -6, opacity: 0.55 });
      }
      HERO_LAYERS.forEach((layer, idx) => {
        const layerEl = layerRefs.current[idx];
        const labelEl = labelRefs.current[idx];
        const leaderEl = leaderRefs.current[idx];
        if (layerEl) {
          gsap.set(layerEl, {
            y: h * layer.explodedPct,
            rotation: layer.explodedRotate,
          });
        }
        if (labelEl) {
          gsap.set(labelEl, { opacity: 1, x: 0 });
        }
        if (leaderEl) {
          gsap.set(leaderEl, { scaleX: 1 });
        }
      });
      return;
    }

    const ctx = gsap.context(() => {
      // Entrance animation on load
      gsap.fromTo(
        stackRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" }
      );
      gsap.fromTo(
        [topCopyRef.current, ctaRowRef.current],
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          delay: 0.15,
          ease: "power3.out",
        }
      );

      // Initial states for scrub targets
      HERO_LAYERS.forEach((layer, idx) => {
        const labelEl = labelRefs.current[idx];
        const leaderEl = leaderRefs.current[idx];
        if (labelEl) {
          gsap.set(labelEl, {
            opacity: 0,
            x: layer.labelSide === "left" ? -24 : 24,
          });
        }
        if (leaderEl) {
          gsap.set(leaderEl, { scaleX: 0 });
        }
      });

      const mm = gsap.matchMedia();

      const buildTimeline = (endValue: string) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top top",
            end: endValue,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        // 0.00 - 0.12 hold assembled; scroll hint fades out at 0.02 - 0.08
        if (scrollHintRef.current) {
          tl.to(scrollHintRef.current, { opacity: 0, duration: 0.06 }, 0.02);
        }

        // 0.12 - 0.58 explode
        tl.to(
          stackRef.current,
          { scale: 1.06, duration: 0.46, ease: "power2.out" },
          0.12
        );

        if (bgWordRef.current) {
          tl.to(
            bgWordRef.current,
            { yPercent: -6, opacity: 0.55, duration: 0.46, ease: "power2.out" },
            0.12
          );
        }

        HERO_LAYERS.forEach((layer, idx) => {
          const layerEl = layerRefs.current[idx];
          if (!layerEl) return;
          tl.to(
            layerEl,
            {
              y: () => (stackRef.current?.clientHeight ?? 480) * layer.explodedPct,
              rotation: layer.explodedRotate,
              duration: 0.31,
              ease: "power2.out",
            },
            0.12 + idx * 0.03
          );
        });

        // 0.50 - 0.88 labels + leaders in
        HERO_LAYERS.forEach((_, idx) => {
          const labelEl = labelRefs.current[idx];
          const leaderEl = leaderRefs.current[idx];
          const startAt = 0.5 + idx * 0.06;

          if (labelEl) {
            tl.to(
              labelEl,
              { opacity: 1, x: 0, duration: 0.08, ease: "power3.out" },
              startAt
            );
          }
          if (leaderEl) {
            tl.to(
              leaderEl,
              { scaleX: 1, duration: 0.08, ease: "power3.out" },
              startAt
            );
          }
        });

        // 0.88 - 1.00 hold + CTA pulse once
        if (ctaRowRef.current) {
          tl.to(
            ctaRowRef.current,
            { scale: 1.05, duration: 0.06, ease: "power2.out" },
            0.88
          );
          tl.to(
            ctaRowRef.current,
            { scale: 1, duration: 0.06, ease: "power2.inOut" },
            0.94
          );
        }
      };

      mm.add("(min-width: 750px)", () => buildTimeline("+=240%"));
      mm.add("(max-width: 749px)", () => buildTimeline("+=190%"));
    }, rootRef);

    // Decode layer images with 1500ms cap before refreshing ScrollTrigger
    const decodeImages = async () => {
      const imgs = Array.from(
        stackRef.current?.querySelectorAll("img") ?? []
      ) as HTMLImageElement[];

      const decodeAll = Promise.all(
        imgs.map((img) =>
          typeof img.decode === "function"
            ? img.decode().catch(() => undefined)
            : Promise.resolve()
        )
      );
      const timeout = new Promise<void>((resolve) =>
        window.setTimeout(resolve, 1500)
      );
      await Promise.race([decodeAll, timeout]);
      ScrollTrigger.refresh();
    };
    void decodeImages();

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} id="home" className="relative bg-char text-cream">
      <div
        ref={stageRef}
        className={`relative flex w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_55%,rgba(255,106,26,0.35)_0%,rgba(20,18,16,0)_60%)] px-4 ${
          reducedMotion ? "min-h-[100svh] py-24" : "h-[100svh]"
        }`}
      >
        <h1 className="sr-only">
          CRUNCH CULT — Fried chicken, burgers and shakes takeaway
        </h1>

        {/* Giant outlined background wordmark (fixed-box SVG prevents font-swap CLS) */}
        <div
          ref={bgWordRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center px-4 text-center select-none will-change-transform"
        >
          <svg
            viewBox="0 0 600 320"
            className="h-auto w-[86vw] max-w-[520px] lg:hidden"
          >
            <text
              x="300"
              y="108"
              textAnchor="middle"
              dominantBaseline="central"
              fill="none"
              stroke="rgba(255,244,227,0.14)"
              strokeWidth="2"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "150px",
                letterSpacing: "-0.02em",
              }}
            >
              CRUNCH
            </text>
            <text
              x="300"
              y="236"
              textAnchor="middle"
              dominantBaseline="central"
              fill="none"
              stroke="rgba(255,244,227,0.14)"
              strokeWidth="2"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "150px",
                letterSpacing: "-0.02em",
              }}
            >
              CULT
            </text>
          </svg>

          <svg
            viewBox="0 0 1320 260"
            className="hidden h-auto w-[92vw] max-w-[1400px] lg:block"
          >
            <text
              x="660"
              y="130"
              textAnchor="middle"
              dominantBaseline="central"
              fill="none"
              stroke="rgba(255,244,227,0.14)"
              strokeWidth="2"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "230px",
                letterSpacing: "-0.02em",
              }}
            >
              CRUNCH CULT
            </text>
          </svg>
        </div>

        {/* Top eyebrow copy */}
        <p
          ref={topCopyRef}
          className="absolute top-[9%] left-1/2 z-20 w-full max-w-xl -translate-x-1/2 px-4 text-center text-xs font-bold uppercase tracking-[0.26em] text-gold min-[750px]:top-[11%]"
        >
          Takeaway · Fried Chicken · Burgers · Shakes
        </p>

        {/* Burger stack container */}
        <div
          ref={stackRef}
          className="relative z-10 -mt-6 aspect-square w-[min(64vw,48svh)] will-change-transform min-[750px]:mt-0 min-[750px]:w-[min(54vw,54svh,440px)] lg:w-[min(86vw,60svh,620px)]"
        >
          {HERO_LAYERS.map((layer, idx) => (
            <div
              key={layer.id}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              style={{ zIndex: layer.zIndex }}
              className="absolute inset-0 will-change-transform"
            >
              <FoodImage
                src={layer.file}
                alt={layer.label}
                width={1200}
                height={1200}
                loading="eager"
                fetchPriority={idx < 3 ? "high" : "auto"}
                fallback={
                  <BurgerLayerSvg
                    layer={layer.id}
                    className="h-full w-full object-contain"
                  />
                }
                className="h-full w-full object-contain"
              />
            </div>
          ))}

          {/* Layer callout labels + leader lines */}
          {HERO_LAYERS.map((layer, idx) => {
            const isLeft = layer.labelSide === "left";
            return (
              <div
                key={`label-${layer.id}`}
                ref={(el) => {
                  labelRefs.current[idx] = el;
                }}
                style={{ top: `${layer.labelTopPct}%` }}
                className={`pointer-events-none absolute z-[70] flex -translate-y-1/2 items-center gap-1 will-change-transform min-[750px]:gap-1.5 ${
                  isLeft
                    ? "-left-[15vw] flex-row min-[750px]:left-auto min-[750px]:right-[77.5%]"
                    : "-right-[15vw] flex-row min-[750px]:right-auto min-[750px]:left-[77.5%]"
                }`}
              >
                {!isLeft ? (
                  <span
                    ref={(el) => {
                      leaderRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="h-px w-3 origin-right bg-gold min-[750px]:w-8 min-[750px]:origin-left lg:w-16"
                  />
                ) : null}

                <span className="rounded-full bg-cream px-2 py-0.5 text-[9.5px] font-bold text-char shadow-[3px_3px_0_#141210] whitespace-nowrap min-[750px]:px-3 min-[750px]:py-1.5 min-[750px]:text-xs lg:text-sm">
                  {layer.label}
                </span>

                {isLeft ? (
                  <span
                    ref={(el) => {
                      leaderRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="h-px w-3 origin-left bg-gold min-[750px]:w-8 min-[750px]:origin-right lg:w-16"
                  />
                ) : null}
              </div>
            );
          })}

          {/* Floor shadow ellipse */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[2%] left-1/2 h-[6%] w-[60%] -translate-x-1/2 rounded-full bg-black/50 blur-xl"
          />
        </div>

        {/* Scroll hint & bottom CTAs */}
        <div className="absolute bottom-[13%] left-1/2 z-20 flex w-full max-w-md -translate-x-1/2 flex-col items-center gap-2 px-4 min-[750px]:bottom-[6%] min-[750px]:gap-3">
          {!reducedMotion ? (
            <p
              ref={scrollHintRef}
              className="text-xs font-bold uppercase tracking-[0.22em] text-cream/75"
            >
              Scroll to crunch ↓
            </p>
          ) : null}

          <div
            ref={ctaRowRef}
            className="flex flex-nowrap items-center justify-center gap-2 will-change-transform sm:gap-4"
          >
            <a
              href={buildQuickWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-crunch px-3.5 py-2 font-display text-xs uppercase tracking-wide text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold whitespace-nowrap sm:min-h-[44px] sm:gap-2 sm:px-6 sm:py-3 sm:text-base"
            >
              <WhatsAppIcon size={15} className="sm:h-[17px] sm:w-[17px]" />
              <span>Order on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("menu")}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full border-2 border-cream px-3.5 py-2 font-display text-xs uppercase tracking-wide text-cream transition-colors hover:bg-cream hover:text-char focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold whitespace-nowrap sm:min-h-[44px] sm:px-6 sm:py-3 sm:text-base"
            >
              See Menu
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
