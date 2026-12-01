"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { COOKIE_BARRA } from "@/lib/barra";
import { LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Users, X } from "lucide-react";

/**
 * Barra lateral do painel, no mesmo padrão dos outros projetos da RCO (CRM, Metrics):
 * - desktop: participa do layout (o conteúdo encolhe junto), aberta 224px ou recolhida 80px,
 *   botão de recolher/expandir aparece no hover da barra (ou no foco de teclado);
 *   recolhida, o botão de expandir fica por cima do símbolo da marca;
 * - escolha lembrada num cookie (lido no servidor: abre já no estado certo, sem piscar);
 * - celular: gaveta por cima do conteúdo, aberta pelo botão de menu no canto.
 */

const ITENS = [
  { href: "/painel", rotulo: "Leads", icone: Users },
  { href: "/painel/dashboard", rotulo: "Dashboard", icone: LayoutDashboard },
];

export function BarraLateral({ nome, papel, expandidaInicial }: { nome: string; papel: "rco" | "laboratorio"; expandidaInicial: boolean }) {
  const caminho = usePathname();
  const [expandida, setExpandida] = useState(expandidaInicial);
  const [aberta, setAberta] = useState(false); // gaveta do celular

  function alternar(v: boolean) {
    setExpandida(v);
    document.cookie = `${COOKIE_BARRA}=${v ? "1" : "0"}; path=/painel; max-age=31536000; samesite=lax`;
  }

  // Fecha a gaveta com Esc (ao trocar de página, fecha pelo clique no item).
  useEffect(() => {
    if (!aberta) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberta(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberta]);

  const rotulo = expandida ? "min-w-0 truncate" : "min-w-0 truncate lg:hidden";
  const inicial = nome.trim().charAt(0).toUpperCase() || "A";

  return (
    <>
      <button
        type="button"
        onClick={() => setAberta(true)}
        aria-label="Abrir menu"
        className="fixed left-3 top-3 z-20 grid size-10 place-items-center rounded-marca-sm border border-linha bg-branco text-tinta-2 shadow-marca transition-colors hover:text-azul lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <button
        type="button"
        aria-label="Fechar menu"
        tabIndex={aberta ? 0 : -1}
        onClick={() => setAberta(false)}
        className={`fixed inset-0 z-30 bg-marinho/30 backdrop-blur-sm transition-opacity lg:hidden ${aberta ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <aside
        aria-label="Principal"
        className={`group fixed inset-y-0 left-0 z-40 flex w-60 flex-col overflow-x-hidden border-r border-linha bg-branco transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:translate-x-0 lg:transition-[width] ${
          aberta ? "translate-x-0" : "-translate-x-full"
        } ${expandida ? "lg:w-48" : "lg:w-20"}`}
      >
        <div className={`flex h-16 shrink-0 items-center justify-between gap-2 px-4 ${expandida ? "" : "lg:justify-center lg:px-0"}`}>
          <div className="relative flex items-center">
            <Link href="/painel" className="flex items-center" aria-label="Analisa, início do painel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/marca/logo-cor.svg" alt="" className={`h-9 w-auto ${expandida ? "" : "lg:hidden"}`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/marca/logo-cor.svg" alt="" className={`hidden h-auto w-14 ${expandida ? "" : "lg:block"}`} />
            </Link>
            {!expandida && (
              <button
                type="button"
                onClick={() => alternar(true)}
                aria-label="Expandir barra lateral"
                className="absolute -inset-2 hidden place-items-center rounded-marca-sm bg-branco text-tinta-2 opacity-0 transition-opacity duration-150 hover:bg-fundo hover:text-azul focus-visible:opacity-100 group-hover:opacity-100 lg:grid"
              >
                <PanelLeftOpen className="size-4" aria-hidden />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setAberta(false)}
            aria-label="Fechar menu"
            className="grid size-9 place-items-center rounded-marca-sm text-tinta-2 hover:bg-fundo hover:text-tinta lg:hidden"
          >
            <X className="size-5" aria-hidden />
          </button>

          {expandida && (
            <button
              type="button"
              onClick={() => alternar(false)}
              aria-label="Recolher barra lateral"
              className="hidden size-8 shrink-0 place-items-center rounded-marca-sm text-tinta-2 opacity-0 transition-opacity duration-150 hover:bg-fundo hover:text-azul focus-visible:opacity-100 group-hover:opacity-100 lg:grid"
            >
              <PanelLeftClose className="size-4" aria-hidden />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4" aria-label="Seções do painel">
          <ul className="flex flex-col gap-1.5">
            {ITENS.map((i) => {
              const ativo = i.href === "/painel" ? caminho === "/painel" : caminho.startsWith(i.href);
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    onClick={() => setAberta(false)}
                    title={expandida ? undefined : i.rotulo}
                    aria-current={ativo ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-marca-md px-3 py-3 text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 lg:py-2.5 ${
                      ativo ? "bg-azul text-branco shadow-[0_4px_14px_-4px_rgb(0_89_173/0.5)]" : "text-tinta-2 hover:bg-fundo hover:text-tinta"
                    }`}
                  >
                    <span className="grid size-8 shrink-0 place-items-center">
                      <i.icone className="size-4" aria-hidden />
                    </span>
                    <span className={`flex-1 ${rotulo}`}>{i.rotulo}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={`flex shrink-0 items-center gap-2.5 px-4 py-4 ${expandida ? "" : "lg:flex-col lg:px-0"}`}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-azul text-sm font-bold text-branco" aria-hidden>
            {inicial}
          </span>
          <span className={`flex-1 leading-tight ${rotulo}`}>
            <span className="block truncate text-[13px] font-semibold text-tinta">{nome}</span>
            <span className="block truncate text-xs text-tinta-2">{papel === "rco" ? "RCO" : "Laboratório"}</span>
          </span>
          <form action="/api/painel/sair" method="post" className={expandida ? "" : "lg:hidden"}>
            <button
              aria-label="Sair da conta"
              title="Sair"
              className="grid size-8 shrink-0 place-items-center rounded-marca-sm text-tinta-2 transition-colors hover:bg-fundo hover:text-vermelho"
            >
              <LogOut className="size-[18px]" aria-hidden />
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
