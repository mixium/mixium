import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Mixium", template: "%s | Mixium" },
  description:
    "Plataforma de ferramentas digitais para o concreto e a engenharia: cálculo, planejamento e otimização de processos.",
  icons: {
    icon: "/favicon.png",
  },
};

/**
 * Layout raiz propositalmente mínimo: não importa CSS nem JS globais.
 * Tudo da plataforma vive no grupo de rotas (site). Qualquer rota que hospede
 * uma ferramenta de terceiros dentro deste app deve ficar em um grupo separado,
 * com layout próprio, para nunca herdar estilos ou scripts da plataforma.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
