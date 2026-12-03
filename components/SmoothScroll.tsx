"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type PageScroll = (top: number, onComplete?: () => void) => void;
const ScrollContext = createContext<PageScroll>((top, onComplete) => {
  window.scrollTo({ top, behavior: "instant" });
  onComplete?.();
});

export const usePageScroll = () => useContext(ScrollContext);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const scrollTo = useCallback<PageScroll>((top, onComplete) => {
    const lenis = lenisRef.current;
    if (!lenis) {
      window.scrollTo({ top, behavior: "instant" });
      onComplete?.();
      return;
    }
    lenis.resize();
    lenis.scrollTo(top, {
      duration: 1.2,
      immediate: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onComplete,
    });
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const updateRaf = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateRaf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateRaf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <ScrollContext.Provider value={scrollTo}>{children}</ScrollContext.Provider>;
}
