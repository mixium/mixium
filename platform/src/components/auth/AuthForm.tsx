"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ROLE_LABELS, SELECTABLE_ROLES, type UserRole } from "@/lib/types";

interface AuthFormProps {
  initialMode: "entrar" | "cadastro";
  next: string;
  configured: boolean;
}

type Feedback = { kind: "error" | "success" | "info"; text: string } | null;

function translateError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Este e-mail já tem cadastro. Use a aba Entrar.";
  if (m.includes("password") && m.includes("characters")) return "A senha precisa ter pelo menos 8 caracteres.";
  if (m.includes("rate limit")) return "Muitas tentativas. Aguarde alguns minutos e tente de novo.";
  return "Não foi possível concluir. Tente novamente em instantes.";
}

export function AuthForm({ initialMode, next, configured }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"entrar" | "cadastro">(initialMode);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const signingUp = mode === "cadastro";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const supabase = createClient();
    if (!supabase) {
      setFeedback({ kind: "error", text: "A autenticação ainda não foi configurada neste ambiente." });
      return;
    }

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setBusy(true);

    if (signingUp) {
      const fullName = String(form.get("full_name") ?? "").trim();
      const role = String(form.get("role") ?? "student") as UserRole;

      if (!fullName) {
        setFeedback({ kind: "error", text: "Informe seu nome completo." });
        setBusy(false);
        return;
      }
      if (password.length < 8) {
        setFeedback({ kind: "error", text: "A senha precisa ter pelo menos 8 caracteres." });
        setBusy(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, role },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });

      setBusy(false);

      if (error) {
        setFeedback({ kind: "error", text: translateError(error.message) });
        return;
      }

      if (data.session) {
        router.push(next);
        router.refresh();
        return;
      }

      setFeedback({
        kind: "success",
        text: "Conta criada. Enviamos um link de confirmação para o seu e-mail.",
      });
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);

    if (error) {
      setFeedback({ kind: "error", text: translateError(error.message) });
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <div className="mx-form-wrap">
      <div className="mx-tabs" role="tablist" aria-label="Acesso à conta">
        <button
          type="button"
          role="tab"
          className="mx-tab"
          aria-selected={!signingUp}
          onClick={() => {
            setMode("entrar");
            setFeedback(null);
          }}
        >
          Entrar
        </button>
        <button
          type="button"
          role="tab"
          className="mx-tab"
          aria-selected={signingUp}
          onClick={() => {
            setMode("cadastro");
            setFeedback(null);
          }}
        >
          Criar conta
        </button>
      </div>

      {!configured && (
        <p className="mx-notice mx-notice--info" style={{ marginBottom: 18 }}>
          A autenticação depende das variáveis do Supabase, que ainda não foram configuradas neste
          ambiente.
        </p>
      )}

      <form className="mx-form" onSubmit={onSubmit} noValidate>
        {signingUp && (
          <>
            <div className="mx-field">
              <label htmlFor="full_name">Nome completo</label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                className="mx-input"
                autoComplete="name"
                required
              />
            </div>

            <div className="mx-field">
              <label htmlFor="role">Você é</label>
              <select id="role" name="role" className="mx-input" defaultValue="student">
                {SELECTABLE_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div className="mx-field">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            className="mx-input"
            autoComplete="email"
            required
          />
        </div>

        <div className="mx-field">
          <label htmlFor="password">Senha</label>
          <input
            id="password"
            name="password"
            type="password"
            className="mx-input"
            autoComplete={signingUp ? "new-password" : "current-password"}
            minLength={signingUp ? 8 : undefined}
            required
          />
          {signingUp && <span className="mx-field__hint">Use pelo menos 8 caracteres.</span>}
        </div>

        {feedback && (
          <p
            className={`mx-notice mx-notice--${feedback.kind}`}
            role={feedback.kind === "error" ? "alert" : "status"}
          >
            {feedback.text}
          </p>
        )}

        <button type="submit" className="mx-btn" disabled={busy || !configured}>
          {busy ? "Aguarde..." : signingUp ? "Criar conta" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
