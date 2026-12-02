import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { Flow } from "@/components/home/Flow";
import { ToolsPreview } from "@/components/home/ToolsPreview";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Flow />
      <ToolsPreview />

      <section className="mx-section" aria-labelledby="mx-about-title" style={{ paddingTop: 0 }}>
        <div className="mx-shell">
          <div className="mx-cta-band">
            <div className="mx-prose">
              <h2 id="mx-about-title" className="mx-section__title">
                Nascida na sala de aula
              </h2>
              <p style={{ marginTop: 12, color: "var(--mx-text-soft)" }}>
                O Mixium surgiu de necessidades reais do ensino do concreto: reunir, em um único
                ambiente, as ferramentas que estudantes, docentes e profissionais usam no dia a dia.
              </p>

            </div>
            <Link href="/sobre" className="mx-btn mx-btn--ghost">
              Conhecer o projeto
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
