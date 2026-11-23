"use client";

/**
 * Único ponto de entrada do GSAP na plataforma.
 *
 * Só componentes de interface da plataforma importam este módulo, então o
 * GSAP/ScrollTrigger entram apenas nos bundles dessas páginas. Ferramentas de
 * terceiros rodam em iframe isolado e nunca recebem estes scripts.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };
