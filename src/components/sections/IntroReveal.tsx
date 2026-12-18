"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useSmoothScroll } from "@/context/SmoothScrollContext";
import { isReducedMotionPreferred, ScrollTrigger } from "@/lib/gsap";

const INTRO_STORAGE_KEY = "crunch_cult_intro_seen_v1";
const BEAT_WORDS = ["MARINATE.", "DOUBLE-COAT.", "CRUNCH."];

type IntroPhase = "checking" | "playing" | "opening" | "done";

export function IntroReveal() {
  const { stopScroll, startScroll } = useSmoothScroll();
  const [phase, setPhase] = useState<IntroPhase>("checking");
  const [beatIndex, setBeatIndex] = useState(0);

  const finishIntro = useCallback(() => {
    setPhase("done");
    startScroll();
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, [startScroll]);

  const handleSkip = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setPhase((cur) => (cur === "done" ? "done" : "opening"));
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }

    if (seen || isReducedMotionPreferred()) {
      setPhase("done");
      return;
    }

    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }

    stopScroll();
    setPhase("playing");

    const t1 = window.setTimeout(() => setBeatIndex(1), 680);
    const t2 = window.setTimeout(() => setBeatIndex(2), 1360);
    const tOpen = window.setTimeout(() => setPhase("opening"), 2050);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(tOpen);
      window.removeEventListener("keydown", onKeyDown);
      startScroll();
    };
  }, [handleSkip, startScroll, stopScroll]);

  useEffect(() => {
    if (phase !== "opening") return;
    const tDone = window.setTimeout(finishIntro, 970);
    return () => window.clearTimeout(tDone);
  }, [finishIntro, phase]);

  if (phase === "done") return null;

  const isOpening = phase === "opening";

  return (
    <div
      aria-hidden={isOpening}
      data-intro-reveal={phase}
      className={`fixed inset-0 z-[300] overflow-hidden select-none ${
        isOpening ? "pointer-events-none" : ""
      }`}
    >
      {/* Top shutter */}
      <motion.div
        initial={{ y: "0%" }}
        animate={isOpening ? { y: "-100%" } : { y: "0%" }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-x-0 top-0 h-1/2 border-b-2 border-crunch bg-char will-change-transform"
      >
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(255,106,26,0.28)_0%,rgba(20,18,16,0)_70%)]"
        />
      </motion.div>

      {/* Bottom shutter */}
      <motion.div
        initial={{ y: "0%" }}
        animate={isOpening ? { y: "100%" } : { y: "0%" }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-x-0 bottom-0 h-1/2 border-t-2 border-crunch bg-char will-change-transform"
      >
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,194,46,0.18)_0%,rgba(20,18,16,0)_70%)]"
        />
      </motion.div>

      {/* Center brand glide & smooth beat crossfades */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={
          isOpening
            ? { opacity: 0, scale: 1.04 }
            : phase === "playing"
            ? { opacity: 1, scale: 1 }
            : { opacity: 0, scale: 0.92 }
        }
        transition={
          isOpening
            ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center will-change-transform"
      >
        <BrandLogo size="xl" />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={
            phase === "playing" ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
          }
          transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 text-xs font-bold uppercase tracking-[0.28em] text-gold sm:text-sm"
        >
          Crunch is a cult.
        </motion.p>

        {/* Smooth charge bar + crossfading beat words */}
        <div className="mt-6 w-56 sm:w-72">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-cream/15">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={phase === "playing" ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 1.95, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full origin-left bg-gradient-to-r from-crunch to-gold will-change-transform"
            />
          </div>

          <div className="relative mt-2.5 h-6 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={BEAT_WORDS[beatIndex]}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-sm uppercase tracking-[0.2em] text-cream/85"
              >
                {BEAT_WORDS[beatIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Skip button */}
      {phase === "playing" ? (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute right-5 bottom-6 z-20 inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-cream/25 bg-ash/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cream/90 transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
        >
          Skip →
        </button>
      ) : null}
    </div>
  );
}
