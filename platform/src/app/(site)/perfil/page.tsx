import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getSessionUser } from "@/lib/auth";
import { getProfile } from "@/lib/data/profile";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/entrar?next=/perfil");

  const profile = await getProfile(user.id);
  const meta = (user.user_metadata as { full_name?: string; role?: string } | undefined) ?? {};

  return (
    <div className="mx-shell mx-page">
      <h1 className="mx-page__title">Seu perfil</h1>
      <p className="mx-page__lead">Mantenha seus dados atualizados para contato e colaboração.</p>

      <div className="mx-form-wrap mx-form-wrap--wide" style={{ marginTop: 40 }}>
        <ProfileForm
          email={user.email ?? ""}
          profile={{
            full_name: profile?.full_name ?? meta.full_name ?? "",
            role: profile?.role ?? "student",
            institution: profile?.institution ?? null,
            bio: profile?.bio ?? null,
            linkedin_url: profile?.linkedin_url ?? null,
            lattes_url: profile?.lattes_url ?? null,
          }}
        />
      </div>
    </div>
  );
}
