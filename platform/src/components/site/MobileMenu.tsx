"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut, LogIn, Menu, User, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface MobileMenuProps {
  displayName: string | null;
  signOutAction: () => Promise<void>;
}

export function MobileMenu({ displayName, signOutAction }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // fecha ao trocar de rota
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const link = (href: string, label: string, icon: React.ReactNode) => (
    <Link
      href={href}
      className="mx-drawer__link"
      aria-current={pathname === href ? "page" : undefined}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );

  return (
    <>
      <button
        type="button"
        className="mx-icon-btn mx-menu-toggle"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mx-drawer"
        aria-label="Abrir menu"
      >
        <Menu aria-hidden="true" />
      </button>

      {open && <div className="mx-drawer-overlay" onClick={() => setOpen(false)} />}

      <aside id="mx-drawer" className="mx-drawer" data-open={open} aria-hidden={!open}>
        <div className="mx-drawer__top">
          <strong className="mx-drawer__title">Menu</strong>
          <button
            type="button"
            className="mx-icon-btn"
            onClick={() => setOpen(false)}
            aria-label="Fechar menu"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        {displayName && (
          <div className="mx-drawer__who">
            <span>Conectado como</span>
            <strong>{displayName}</strong>
          </div>
        )}

        <nav className="mx-drawer__nav" aria-label="Conta">
          {displayName ? (
            <>
              {link("/painel", "Painel", <LayoutDashboard aria-hidden="true" />)}
              {link("/perfil", "Perfil", <User aria-hidden="true" />)}
              <form action={signOutAction} className="mx-inline-form">
                <button type="submit" className="mx-drawer__link">
                  <LogOut aria-hidden="true" />
                  <span>Sair</span>
                </button>
              </form>
            </>
          ) : (
            link("/entrar", "Entrar", <LogIn aria-hidden="true" />)
          )}
        </nav>

        <ThemeToggle />

        <p className="mx-drawer__note">
          As páginas principais ficam na barra inferior, para você trocar de área sem perder espaço
          no topo.
        </p>
      </aside>
    </>
  );
}
