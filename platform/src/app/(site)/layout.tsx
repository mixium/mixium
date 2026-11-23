import type { ReactNode } from "react";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";
import { getDisplayName, getSessionUser } from "@/lib/auth";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BottomNav } from "@/components/site/BottomNav";
import { SmoothScroll } from "@/components/site/SmoothScroll";

// Define o tema antes da pintura para evitar "flash" e marca que o JS está ativo.
const BOOT_SCRIPT = `(function(){var r=document.documentElement;r.classList.add('mx-js');try{var s=localStorage.getItem('mixium-theme');var d=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;r.setAttribute('data-theme',s==='dark'||s==='light'?s:(d?'dark':'light'));}catch(e){r.setAttribute('data-theme','light');}})();`;

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  const displayName = getDisplayName(user);

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Aldrich&family=Chivo:wght@300;400;700&display=swap"
        precedence="default"
      />
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />

      <div className="mx-app">
        <SmoothScroll />
        <a className="mx-skip" href="#conteudo">
          Ir para o conteúdo
        </a>
        <Header displayName={displayName} />
        <main id="conteudo">{children}</main>
        <Footer />
        <BottomNav loggedIn={Boolean(user)} />
      </div>
    </>
  );
}
