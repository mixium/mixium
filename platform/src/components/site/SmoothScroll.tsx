"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Smooth scroll só nas páginas informativas da plataforma.
 *
 * A página de uma ferramenta (/ferramentas/[slug]) hospeda um <iframe> de
 * terceiros: o Lenis nunca é montado ali, para que a rolagem dentro da
 * ferramenta continue nativa e sob controle exclusivo dela.
 */
const TOOL_PAGE = /^\/ferramentas\/[^/]+$/;

export function SmoothScroll() {
  const pathname = usePathname();
  const enabled = !TOOL_PAGE.test(pathname);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      touchMultiplier: 1.1,
    });

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // O conteúdo muda por rota; garante que o ScrollTrigger meça de novo.
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, [enabled, pathname]);

  return null;
}
