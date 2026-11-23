"use client";

export default function LaboratoryError({ reset }: { reset: () => void }) {
  return (
    <div className="mx-shell mx-page">
      <section className="mx-form-wrap">
        <span className="mx-eyebrow">Ferramenta de concreto</span>
        <h1 className="mx-page__title" style={{ fontSize: "2rem" }}>Banco técnico indisponível</h1>
        <p className="mx-page__lead">
          Confira se o banco do dump do Enrico está no projeto Supabase configurado e se as migrações
          <code> 0002</code> e <code> 0003</code> foram aplicadas.
        </p>
        <button className="mx-btn" type="button" onClick={reset}>Tentar novamente</button>
      </section>
    </div>
  );
}
