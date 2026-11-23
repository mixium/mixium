import { Variable } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-shell mx-page">
      <h1 className="mx-page__title">Página não encontrada</h1>
      <p className="mx-page__lead">O endereço não existe ou foi movido.</p>
      <div style={{ marginTop: 28 }}>
        <Link href="/" className="mx-btn">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
