import Link from "next/link";
import { LayoutDashboard, LogIn, LogOut, User } from "lucide-react";
import { signOut } from "@/lib/auth-actions";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";

export function Header({ displayName }: { displayName: string | null }) {
  return (
    <header className="mx-header">
      <Link href="/" className="mx-logo">
        MIXIUM
      </Link>

      <nav className="mx-nav" aria-label="Principal">
        <NavLinks />

        <div className="mx-nav__actions">
          <ThemeToggle />

          {displayName ? (
            <>
              <span className="mx-user-badge">{displayName}</span>
              <Link href="/painel" className="mx-icon-btn" aria-label="Painel" title="Painel">
                <LayoutDashboard aria-hidden="true" />
              </Link>
              <Link href="/perfil" className="mx-icon-btn" aria-label="Perfil" title="Perfil">
                <User aria-hidden="true" />
              </Link>
              <form action={signOut} className="mx-inline-form">
                <button type="submit" className="mx-icon-btn" aria-label="Sair" title="Sair">
                  <LogOut aria-hidden="true" />
                </button>
              </form>
            </>
          ) : (
            <Link href="/entrar" className="mx-icon-btn" aria-label="Entrar" title="Entrar">
              <LogIn aria-hidden="true" />
            </Link>
          )}
        </div>
      </nav>

      <MobileMenu displayName={displayName} signOutAction={signOut} />
    </header>
  );
}
