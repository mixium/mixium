import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getProfile } from "@/lib/data/profile";
import { listOwnTools } from "@/lib/data/tools";
import { firstName } from "@/lib/format";
import { ROLE_LABELS, TOOL_STATUS_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Painel" };

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/entrar?next=/painel");

  const [profile, ownTools] = await Promise.all([getProfile(user.id), listOwnTools(user.id)]);

  const metaName = (user.user_metadata as { full_name?: string } | undefined)?.full_name;
  const name = profile?.full_name || metaName || user.email?.split("@")[0] || "";

  return (
    <div className="mx-shell mx-page">
      <h1 className="mx-page__title">Olá, {firstName(name, "por aqui")}</h1>
      <p className="mx-page__lead">Acompanhe sua conta e as ferramentas ligadas ao seu usuário.</p>

      <div className="mx-dash">
        <section className="mx-panel" aria-labelledby="mx-own-tools">
          <h2 id="mx-own-tools" className="mx-panel__title">
            Minhas ferramentas
          </h2>

          {ownTools.length > 0 ? (
            <ul className="mx-facts">
              {ownTools.map((tool) => (
                <li key={tool.id}>
                  <strong style={{ textAlign: "left" }}>{tool.name}</strong>
                  <span className="mx-status">{TOOL_STATUS_LABELS[tool.status]}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mx-empty">
              <strong>Você ainda não tem ferramentas cadastradas.</strong>
              O envio de ferramentas pela plataforma será liberado em breve.
            </div>
          )}
        </section>

        <div className="mx-stack">
          <section className="mx-panel" aria-labelledby="mx-account">
            <h2 id="mx-account" className="mx-panel__title">
              Conta
            </h2>
            <ul className="mx-facts">
              <li>
                <span>Nome</span>
                <strong>{name || "Não informado"}</strong>
              </li>
              <li>
                <span>E-mail</span>
                <strong>{user.email ?? "Não informado"}</strong>
              </li>
              <li>
                <span>Perfil</span>
                <strong>{profile ? ROLE_LABELS[profile.role] : "Não definido"}</strong>
              </li>
            </ul>
            <div style={{ marginTop: 20 }}>
              <Link href="/perfil" className="mx-btn mx-btn--ghost">
                Editar perfil
              </Link>
            </div>
          </section>

          <section className="mx-panel" aria-labelledby="mx-explore">
            <h2 id="mx-explore" className="mx-panel__title">
              Explorar
            </h2>
            <p style={{ color: "var(--mx-text-soft)", marginBottom: 16 }}>
              Veja as ferramentas publicadas e abra a que precisar.
            </p>
            <Link href="/ferramentas" className="mx-btn">
              Ver ferramentas
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
