"use client";

import { useEffect } from "react";
import { GallerySection } from "@/components/sections/GallerySection";
import { HeroExplode } from "@/components/sections/HeroExplode";
import { IntroReveal } from "@/components/sections/IntroReveal";
import { IntroStrip } from "@/components/sections/IntroStrip";
import { MenuDial } from "@/components/sections/MenuDial";
import { OfferMarquee } from "@/components/sections/OfferMarquee";
import { OrderContactSection } from "@/components/sections/OrderContactSection";
import { PopularStrip } from "@/components/sections/PopularStrip";
import { StorySection } from "@/components/sections/StorySection";
import { registerGsapPlugins, ScrollTrigger } from "@/lib/gsap";

export function HomeClient() {
  useEffect(() => {
    registerGsapPlugins();
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <>
      <IntroReveal />
      <main>
        <HeroExplode />
        <IntroStrip />
        <OfferMarquee />
        <PopularStrip />
        <MenuDial />
        <StorySection />
        <GallerySection />
        <OrderContactSection />
      </main>
    </>
  );
}
