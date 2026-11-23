import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getSessionUser } from "@/lib/auth";
import { getSupabaseEnv } from "@/lib/env";
import { safeNextPath } from "@/lib/format";

export const metadata: Metadata = { title: "Entrar" };

interface LoginPageProps {
  searchParams: Promise<{ modo?: string; next?: string; erro?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safeNextPath(params.next);

  const user = await getSessionUser();
  if (user) redirect(next);

  return (
    <div className="mx-shell mx-page">
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <h1 className="mx-page__title" style={{ marginInline: "auto" }}>
          Acesse sua conta
        </h1>
      </div>

      {params.erro === "confirmacao" && (
        <p
          className="mx-notice mx-notice--error"
          role="alert"
          style={{ width: "min(100%, 480px)", marginInline: "auto", marginBottom: 20 }}
        >
          O link de confirmação é inválido ou expirou. Entre com seu e-mail e senha ou crie a conta
          novamente.
        </p>
      )}

      <AuthForm
        initialMode={params.modo === "cadastro" ? "cadastro" : "entrar"}
        next={next}
        configured={getSupabaseEnv() !== null}
      />
    </div>
  );
}
