"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ABAS = [
  { href: "/painel", rotulo: "Leads" },
  { href: "/painel/dashboard", rotulo: "Dashboard" },
];

export function Abas() {
  const caminho = usePathname();
  return (
    <nav aria-label="Seções do painel" className="flex gap-1 rounded-marca-md bg-fundo p-1">
      {ABAS.map((a) => {
        const ativa = a.href === "/painel" ? caminho === "/painel" : caminho.startsWith(a.href);
        return (
          <Link
            key={a.href}
            href={a.href}
            aria-current={ativa ? "page" : undefined}
            className={`rounded-marca-sm px-3.5 py-2 text-sm font-bold transition-colors sm:px-4 ${ativa ? "bg-branco text-azul shadow-marca" : "text-tinta-2 hover:text-tinta"}`}
          >
            {a.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
