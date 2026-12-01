"use client";

import { CalendarDays, Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { PERIODOS, type Periodo } from "@/lib/indicadores";

export type FiltroPeriodo = Periodo | "todos";

const OPCOES: { id: FiltroPeriodo; rotulo: string }[] = [{ id: "todos", rotulo: "Todo o período" }, ...PERIODOS];

/** Lista suspensa própria para filtrar os leads pela data de chegada. */
export function FiltroData({ valor, mudar }: { valor: FiltroPeriodo; mudar: (v: FiltroPeriodo) => void }) {
  const id = useId();
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const atual = OPCOES.find((o) => o.id === valor) ?? OPCOES[0];

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  function abrir() {
    setAtivo(Math.max(0, OPCOES.findIndex((o) => o.id === valor)));
    setAberto(true);
  }
  function escolher(i: number) {
    mudar(OPCOES[i].id);
    setAberto(false);
  }
  function teclado(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!aberto) return abrir();
      setAtivo((a) => Math.min(OPCOES.length - 1, Math.max(0, a + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (aberto) escolher(ativo);
      else abrir();
    } else if (e.key === "Escape" && aberto) {
      e.preventDefault();
      setAberto(false);
    } else if (e.key === "Tab") {
      setAberto(false);
    }
  }

  const filtrando = valor !== "todos";
  return (
    <div ref={raiz} className="relative shrink-0">
      <button
        type="button"
        role="combobox"
        aria-label="Filtrar por data de chegada"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={`${id}-lista`}
        aria-activedescendant={aberto ? `${id}-op-${ativo}` : undefined}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        onKeyDown={teclado}
        className={`campo flex min-h-11 items-center gap-2 whitespace-nowrap text-[15px] ${filtrando ? "!border-azul text-azul" : "text-tinta"} ${
          aberto ? "!border-azul shadow-[0_0_0_4px_var(--azul-suave)]" : ""
        }`}
      >
        <CalendarDays className={`size-4.5 shrink-0 ${filtrando ? "text-azul" : "text-tinta-3"}`} aria-hidden />
        <span className="font-semibold">{atual.rotulo}</span>
        <ChevronDown className={`size-4 shrink-0 text-tinta-3 transition-transform duration-200 ${aberto ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {aberto && (
        <ul
          id={`${id}-lista`}
          role="listbox"
          aria-label="Data de chegada"
          className="absolute right-0 top-[calc(100%+8px)] z-30 min-w-full rounded-marca-md border border-linha bg-branco p-1.5 shadow-marca-forte"
        >
          {OPCOES.map((o, i) => {
            const escolhido = o.id === valor;
            return (
              <li
                key={o.id}
                id={`${id}-op-${i}`}
                role="option"
                aria-selected={escolhido}
                onPointerMove={() => setAtivo(i)}
                onClick={() => escolher(i)}
                className={`flex cursor-pointer items-center justify-between gap-4 whitespace-nowrap rounded-marca-sm px-3 py-2.5 text-[15px] ${
                  i === ativo ? "bg-azul-suave text-marinho" : "text-tinta"
                } ${escolhido ? "font-semibold text-azul" : ""}`}
              >
                {o.rotulo}
                {escolhido && <Check className="size-4 shrink-0 text-azul" aria-hidden />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
