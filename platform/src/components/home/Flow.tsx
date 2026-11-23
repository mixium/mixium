"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const STEPS = [
  {
    title: "Materiais",
    text: "Cadastro estruturado dos materiais usados na produção do concreto.",
  },
  {
    title: "Traços",
    text: "Registro e comparação de traços a partir dos materiais cadastrados.",
  },
  {
    title: "Ensaios",
    text: "Resultados de ensaios guardados junto do traço a que pertencem.",
  },
  {
    title: "Laudos",
    text: "Emissão de laudos técnicos a partir dos dados já registrados.",
  },
  {
    title: "CO₂ incorporado",
    text: "Inserção e análise das emissões incorporadas, com base em parâmetros normativos e referências técnicas atualizadas.",
  },
];

export function Flow() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Fixa a seção e avança as etapas conforme a rolagem. Em telas pequenas
      // ou com movimento reduzido, todas as etapas ficam abertas e sem pin.
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const el = root.current;
        if (!el) return;

        const items = gsap.utils.toArray<HTMLElement>(".mx-flow__step", el);
        let current = -1;

        const activate = (index: number) => {
          if (index === current) return;
          current = index;
          items.forEach((item, i) => {
            item.classList.toggle("is-active", i === index);
            if (i === index) item.setAttribute("aria-current", "step");
            else item.removeAttribute("aria-current");
          });
        };

        el.dataset.mode = "pinned";
        activate(0);

        gsap.fromTo(
          ".mx-flow__fill",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top top+=72",
              end: `+=${items.length * 55}%`,
              pin: true,
              scrub: true,
              onUpdate: (self) =>
                activate(Math.min(items.length - 1, Math.floor(self.progress * items.length))),
            },
          },
        );

        return () => {
          el.dataset.mode = "static";
          items.forEach((item) => {
            item.classList.remove("is-active");
            item.removeAttribute("aria-current");
          });
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="mx-flow" data-mode="static" aria-labelledby="mx-flow-title">
      <div className="mx-shell mx-flow__inner">
        <div>
          <h2 id="mx-flow-title" className="mx-flow__title">
            Do material ao laudo, em um só fluxo
          </h2>
          <p className="mx-flow__lead">
            O caminho que os dados percorrem na plataforma, sem trocar de planilha a cada etapa.
          </p>
          <p className="mx-flow__note">Funcionalidades em desenvolvimento</p>
        </div>

        <ol className="mx-flow__steps">
          <span className="mx-flow__fill" aria-hidden="true" />
          {STEPS.map((step, index) => (
            <li key={step.title} className="mx-flow__step">
              <h3 className="mx-flow__step-title">
                <span className="mx-flow__index">{index + 1}</span>
                {step.title}
              </h3>
              <div className="mx-flow__body">
                <div>
                  <p>{step.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
