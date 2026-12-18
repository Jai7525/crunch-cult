"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { useOrder } from "@/context/OrderContext";
import {
  gsap,
  isReducedMotionPreferred,
  registerGsapPlugins,
  ScrollTrigger,
} from "@/lib/gsap";

export const SECTION_IDS = ["home", "menu", "story", "gallery", "order"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

type SmoothScrollContextValue = {
  activeSection: SectionId;
  scrollToSection: (id: SectionId) => void;
  stopScroll: () => void;
  startScroll: () => void;
};

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { isMobileMenuOpen } = useOrder();
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    registerGsapPlugins();
    ScrollTrigger.config({ ignoreMobileResize: true });

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    window.scrollTo(0, 0);

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.scrollTo(0, 0);
        ScrollTrigger.refresh();
      }
    };
    window.addEventListener("pageshow", handlePageShow);

    if (isReducedMotionPreferred()) {
      return () => {
        window.removeEventListener("pageshow", handlePageShow);
      };
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    const onScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isMobileMenuOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as SectionId;
            if (SECTION_IDS.includes(id)) {
              setActiveSection(id);
            }
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const stopScroll = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const startScroll = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollToSection = useCallback((id: SectionId) => {
    const lenis = lenisRef.current;
    const targetEl = document.getElementById(id);

    if (id === "home" || !targetEl) {
      if (lenis) {
        lenis.start();
        const dist = Math.abs(window.scrollY);
        const duration = Math.min(1.35, Math.max(0.8, dist / 1500));
        lenis.scrollTo(0, { duration });
      } else {
        window.scrollTo({
          top: 0,
          behavior: isReducedMotionPreferred() ? "auto" : "smooth",
        });
      }
      return;
    }

    const rect = targetEl.getBoundingClientRect();
    const targetTop = Math.max(0, rect.top + window.scrollY - 64);

    if (lenis) {
      lenis.start();
      const dist = Math.abs(targetTop - window.scrollY);
      const duration = Math.min(1.35, Math.max(0.8, dist / 1500));
      lenis.scrollTo(targetTop, { duration });
    } else {
      window.scrollTo({
        top: targetTop,
        behavior: isReducedMotionPreferred() ? "auto" : "smooth",
      });
    }
  }, []);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      activeSection,
      scrollToSection,
      stopScroll,
      startScroll,
    }),
    [activeSection, scrollToSection, stopScroll, startScroll]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) {
    throw new Error("useSmoothScroll must be used within SmoothScrollProvider");
  }
  return ctx;
}
