"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Info, Mail, User, Wrench } from "lucide-react";

export function BottomNav({ loggedIn }: { loggedIn: boolean }) {
  const pathname = usePathname();

  const items = [
    { href: "/", label: "Início", icon: Home },
    { href: "/sobre", label: "Sobre", icon: Info },
    { href: "/ferramentas", label: "Ferramentas", icon: Wrench },
    { href: "/contato", label: "Contato", icon: Mail },
    loggedIn
      ? { href: "/painel", label: "Painel", icon: User }
      : { href: "/entrar", label: "Entrar", icon: User },
  ];

  return (
    <nav className="mx-bottom-nav" aria-label="Navegação rápida">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className="mx-bottom-nav__link"
            aria-current={active ? "page" : undefined}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
