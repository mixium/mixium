import type { Metadata } from "next";
import { getContactEmail } from "@/lib/env";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a equipe do Mixium.",
};

export default function ContactPage() {
  const email = getContactEmail();

  return (
    <div className="mx-shell mx-page">
      <h1 className="mx-page__title">Contato</h1>
      <p className="mx-page__lead">
        Dúvidas, sugestões de ferramentas ou interesse em colaborar com o Mixium.
      </p>

      <div className="mx-cta-band" style={{ marginTop: 40 }}>
        {email ? (
          <>
            <div>
              <strong>E-mail</strong>
              <p style={{ color: "var(--mx-text-soft)" }}>{email}</p>
            </div>
            <a className="mx-btn" href={`mailto:${email}`}>
              Enviar e-mail
            </a>
          </>
        ) : (
          <p style={{ color: "var(--mx-text-soft)" }}>
            O canal de contato ainda está sendo definido. Em breve ele aparecerá aqui.
          </p>
        )}
      </div>
    </div>
  );
}
