"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

type Item = { href: string; rotulo: string };

/**
 * Menu do celular/tablet: botão de três linhas que abre um painel logo abaixo do
 * cabeçalho com as seções e o botão de atendimento. Fecha ao tocar num link,
 * ao tocar fora dele ou com Esc.
 */
export function MenuCelular({ itens, chamada }: { itens: Item[]; chamada: string }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    const aoTocarFora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    document.addEventListener("pointerdown", aoTocarFora);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("pointerdown", aoTocarFora);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="lg:hidden">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-controls="menu-celular"
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
        className="grid size-11 place-items-center rounded-marca-md text-branco transition-colors hover:bg-branco/10 focus-visible:bg-branco/10"
      >
        {aberto ? <X className="size-7" aria-hidden /> : <Menu className="size-7" aria-hidden />}
      </button>

      {aberto && (
          <nav
            id="menu-celular"
            aria-label="Seções da página"
            className="absolute inset-x-0 top-full z-50 border-t border-branco/15 bg-azul px-4 pb-6 pt-2 shadow-marca-forte sm:px-6"
          >
            <ul className="flex flex-col">
              {itens.map((m) => (
                <li key={m.href}>
                  <a
                    href={m.href}
                    onClick={() => setAberto(false)}
                    className="block border-b border-branco/10 py-4 text-lg font-semibold text-branco"
                  >
                    {m.rotulo}
                  </a>
                </li>
              ))}
            </ul>
            <a href="#formulario" onClick={() => setAberto(false)} className="botao botao-claro mt-6 w-full justify-center">
              {chamada}
            </a>
          </nav>
      )}
    </div>
  );
}
