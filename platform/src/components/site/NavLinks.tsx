"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const MAIN_LINKS = [
  { href: "/sobre", label: "Sobre" },
  { href: "/ferramentas", label: "Ferramentas" },
  { href: "/contato", label: "Contato" },
] as const;

export function NavLinks() {
  const pathname = usePathname();

  return (
    <div className="mx-nav__links">
      {MAIN_LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className="mx-nav__link"
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
