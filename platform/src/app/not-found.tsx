import Link from "next/link";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";

// Usada para URLs que não casam com nenhuma rota (fora do grupo (site)).
export default function GlobalNotFound() {
  return (
    <div className="mx-app">
      <div className="mx-shell mx-page">
        <h1 className="mx-page__title">Página não encontrada</h1>
        <p className="mx-page__lead">O endereço não existe ou foi movido.</p>
        <div style={{ marginTop: 28 }}>
          <Link href="/" className="mx-btn">
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
