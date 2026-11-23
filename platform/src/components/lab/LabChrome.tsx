import Link from "next/link";
import type { ReactNode } from "react";
import { Beaker, ClipboardList, Factory, FlaskConical, Layers3, Leaf } from "lucide-react";

const sections = [
  { href: "/laboratorio", label: "Visão geral", icon: Beaker },
  { href: "/laboratorio/materiais", label: "Materiais", icon: Layers3 },
  { href: "/laboratorio/fatores-emissao", label: "Emissões", icon: Leaf },
  { href: "/laboratorio/tracos", label: "Traços", icon: ClipboardList },
  { href: "/laboratorio/producoes", label: "Produções", icon: Factory },
  { href: "/laboratorio/amostras", label: "Corpos de prova", icon: FlaskConical },
] as const;

export function LabChrome({
  active,
  children,
}: {
  active: (typeof sections)[number]["href"];
  children: ReactNode;
}) {
  return (
    <div className="mx-shell mx-page mx-lab">
      <nav className="mx-lab-nav" aria-label="Seções do laboratório">
        {sections.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="mx-lab-nav__link"
            aria-current={href === active ? "page" : undefined}
          >
            <Icon aria-hidden="true" size={17} />
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}

export function LabHeading({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="mx-lab-heading">
      <span className="mx-eyebrow">Ferramenta de concreto</span>
      <h1 className="mx-page__title">{title}</h1>
      {lead && <p className="mx-page__lead">{lead}</p>}
    </header>
  );
}

export function LabStatus({
  params,
}: {
  params: { salvo?: string; removido?: string; erro?: string };
}) {
  if (params.erro) {
    return (
      <p className="mx-notice mx-notice--error" role="alert">
        {params.erro === "salvar"
          ? "Não foi possível salvar. Confira as migrações da ferramenta e os dados informados."
          : "Confira os campos obrigatórios e tente novamente."}
      </p>
    );
  }
  if (params.removido) {
    return <p className="mx-notice mx-notice--success" role="status">Registro removido.</p>;
  }
  if (params.salvo) {
    return <p className="mx-notice mx-notice--success" role="status">Registro salvo.</p>;
  }
  return null;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="mx-empty"><strong>Nenhum registro encontrado.</strong>{children}</div>;
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <span className="mx-field__hint">{hint}</span>}
    </div>
  );
}
