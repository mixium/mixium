import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre",
  description: "O que é o Mixium e a quem a plataforma se destina.",
};

export default function AboutPage() {
  return (
    <div className="mx-shell mx-page">
      <h1 className="mx-page__title">Um só lugar para as ferramentas do concreto</h1>

      <div className="mx-prose" style={{ marginTop: 32 }}>
        <p>
          O Mixium é uma plataforma de ferramentas digitais voltadas à manipulação do concreto e a
          outras áreas da engenharia. Ela reúne recursos para cálculo, planejamento e otimização de
          processos em um único ambiente, de fácil acesso em situações acadêmicas e profissionais.
        </p>
        <p>
          O projeto nasceu de necessidades observadas no ensino do concreto e de soluções
          desenvolvidas anteriormente, como calculadoras feitas em Python. Em vez de espalhar cada
          ferramenta em um lugar diferente, a plataforma as organiza juntas, com conta, perfil e
          catálogo.
        </p>
        <p>
          A meta é uma plataforma funcional e validada, capaz de gerenciar dados técnicos e
          ambientais da produção e do desempenho de concretos de cimento Portland: cadastro de
          materiais, traços e ensaios, emissão de laudos técnicos e análise das emissões de CO₂
          incorporadas, com base em parâmetros normativos e referências técnicas atualizadas.
        </p>
      </div>

      <div className="mx-audience">
        <div>
          <h3>Estudantes</h3>
          <p>Ferramentas para praticar cálculos e acompanhar cada etapa do raciocínio.</p>
        </div>
        <div>
          <h3>Docentes</h3>
          <p>Recursos para apoiar aulas, exemplos e atividades sobre o concreto.</p>
        </div>
        <div>
          <h3>Profissionais</h3>
          <p>Apoio para planejar, comparar traços e documentar resultados.</p>
        </div>
      </div>
    </div>
  );
}
