"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ConcreteSection } from "./ConcreteSection";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const random = gsap.utils.random;

        // Momento principal: o texto entra e os agregados "caem" na mistura.
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .fromTo(
            ".mx-hero__copy > *",
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.09 },
            0,
          )
          .fromTo(
            ".mx-hero .mx-agg",
            {
              x: () => random(-120, 120),
              y: () => random(-260, -80),
              rotation: () => random(-140, 140),
              scale: 0.5,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
              duration: 1.3,
              stagger: { amount: 1.2, from: "random" },
            },
            0.1,
          );

        // Rolagem: o conjunto de agregados dá um zoom de verdade (aproxima ao
        // descer, afasta ao subir) enquanto cada camada se desloca em ritmo
        // diferente, revelando o interior do concreto.
        const scrollFx = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        scrollFx.fromTo(
          ".mx-hero .mx-zoom",
          { scale: 0.85 },
          { scale: 1.7, ease: "none" },
          0,
        );

        gsap.utils.toArray<SVGGElement>(".mx-layer").forEach((layer, index) => {
          scrollFx.fromTo(
            layer,
            { y: 0 },
            { y: -(20 + index * 30), ease: "none" },
            0,
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="mx-shell mx-hero" aria-labelledby="mx-hero-title">
      <div className="mx-hero__copy">
        <h1 id="mx-hero-title" className="mx-hero__title">
          Ferramentas digitais para dosar, ensaiar e medir o concreto.
        </h1>
        <p className="mx-hero__lead">
          Cálculo, planejamento e otimização de processos reunidos em um só lugar, para estudantes,
          docentes e profissionais da engenharia.
        </p>
        <div className="mx-hero__actions">
          <Link href="/ferramentas" className="mx-btn">
            Explorar ferramentas
          </Link>
          <Link href="/entrar?modo=cadastro" className="mx-btn mx-btn--ghost">
            Criar conta
          </Link>
        </div>
      </div>

      <figure className="mx-hero__figure">
        <div className="mx-hero__stage">
          <ConcreteSection />
        </div>
        <figcaption className="mx-hero__caption">
          Seção de concreto: agregados graúdos e médios, areia e pasta de cimento.
        </figcaption>
      </figure>
    </section>
  );
}
