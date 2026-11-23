"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileFormState } from "@/app/(site)/perfil/actions";
import { ROLE_LABELS, SELECTABLE_ROLES, type Profile } from "@/lib/types";

interface ProfileFormProps {
  email: string;
  profile: Pick<Profile, "full_name" | "role" | "institution" | "bio" | "linkedin_url" | "lattes_url">;
}

export function ProfileForm({ email, profile }: ProfileFormProps) {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(updateProfile, null);
  const errors = state?.fieldErrors ?? {};
  const isAdmin = profile.role === "admin";

  return (
    <form action={action} className="mx-form" noValidate>
      <div className="mx-field">
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" className="mx-input" value={email} disabled readOnly />
      </div>

      <div className="mx-field">
        <label htmlFor="full_name">Nome completo</label>
        <input
          id="full_name"
          name="full_name"
          className="mx-input"
          defaultValue={profile.full_name}
          aria-invalid={Boolean(errors.full_name)}
          required
        />
        {errors.full_name && <span className="mx-field__error">{errors.full_name}</span>}
      </div>

      <div className="mx-form__row">
        <div className="mx-field">
          <label htmlFor="role">Perfil</label>
          {isAdmin ? (
            <input id="role" className="mx-input" value={ROLE_LABELS.admin} disabled readOnly />
          ) : (
            <select id="role" name="role" className="mx-input" defaultValue={profile.role}>
              {SELECTABLE_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mx-field">
          <label htmlFor="institution">Instituição</label>
          <input
            id="institution"
            name="institution"
            className="mx-input"
            defaultValue={profile.institution ?? ""}
            aria-invalid={Boolean(errors.institution)}
          />
          {errors.institution && <span className="mx-field__error">{errors.institution}</span>}
        </div>
      </div>

      <div className="mx-field">
        <label htmlFor="bio">Biografia</label>
        <textarea
          id="bio"
          name="bio"
          className="mx-input"
          rows={5}
          defaultValue={profile.bio ?? ""}
          placeholder="Conte sua área de atuação e seus interesses."
          aria-invalid={Boolean(errors.bio)}
        />
        {errors.bio && <span className="mx-field__error">{errors.bio}</span>}
      </div>

      <div className="mx-form__row">
        <div className="mx-field">
          <label htmlFor="linkedin_url">LinkedIn</label>
          <input
            id="linkedin_url"
            name="linkedin_url"
            type="url"
            className="mx-input"
            defaultValue={profile.linkedin_url ?? ""}
            placeholder="https://linkedin.com/in/..."
            aria-invalid={Boolean(errors.linkedin_url)}
          />
          {errors.linkedin_url && <span className="mx-field__error">{errors.linkedin_url}</span>}
        </div>

        <div className="mx-field">
          <label htmlFor="lattes_url">Currículo Lattes</label>
          <input
            id="lattes_url"
            name="lattes_url"
            type="url"
            className="mx-input"
            defaultValue={profile.lattes_url ?? ""}
            placeholder="http://lattes.cnpq.br/..."
            aria-invalid={Boolean(errors.lattes_url)}
          />
          {errors.lattes_url && <span className="mx-field__error">{errors.lattes_url}</span>}
        </div>
      </div>

      {state && (
        <p
          className={`mx-notice mx-notice--${state.ok ? "success" : "error"}`}
          role={state.ok ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}

      <button type="submit" className="mx-btn" disabled={pending}>
        {pending ? "Salvando..." : "Salvar alterações"}
      </button>
    </form>
  );
}
