"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

type Grupo = { grupo: string; itens: string[] };

/**
 * Lista suspensa própria (padrão combobox + listbox da WAI-ARIA).
 * Teclado: setas, Home/End, Enter/Espaço escolhem, Esc fecha, letras pulam para o item.
 * O valor vai num input escondido com `name`, então o FormData do formulário continua igual.
 */
export function Seletor({
  rotuloId,
  name,
  grupos,
  placeholder,
  invalido,
  onEscolher,
}: {
  /** id do texto que nomeia o campo (o Seletor não deve ficar dentro de um <label>). */
  rotuloId?: string;
  name: string;
  grupos: Grupo[];
  placeholder: string;
  invalido?: boolean;
  onEscolher?: (valor: string) => void;
}) {
  const id = useId();
  const itens = useMemo(() => grupos.flatMap((g) => g.itens), [grupos]);
  const [valor, setValor] = useState("");
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const busca = useRef({ texto: "", ate: 0 });

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return;
    lista.current?.querySelector<HTMLElement>(`[data-i="${ativo}"]`)?.scrollIntoView({ block: "nearest" });
  }, [aberto, ativo]);

  function abrir() {
    setAtivo(Math.max(0, itens.indexOf(valor)));
    setAberto(true);
  }

  function escolher(i: number) {
    const v = itens[i];
    if (v === undefined) return;
    setValor(v);
    setAberto(false);
    onEscolher?.(v);
  }

  function teclado(e: React.KeyboardEvent) {
    const ultimo = itens.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!aberto) abrir();
        else setAtivo((a) => Math.min(ultimo, a + 1));
        return;
      case "ArrowUp":
        e.preventDefault();
        if (!aberto) abrir();
        else setAtivo((a) => Math.max(0, a - 1));
        return;
      case "Home":
        if (aberto) {
          e.preventDefault();
          setAtivo(0);
        }
        return;
      case "End":
        if (aberto) {
          e.preventDefault();
          setAtivo(ultimo);
        }
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (aberto) escolher(ativo);
        else abrir();
        return;
      case "Escape":
        if (aberto) {
          e.preventDefault();
          setAberto(false);
        }
        return;
      case "Tab":
        setAberto(false);
        return;
    }
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const agora = Date.now();
      busca.current.texto = (agora < busca.current.ate ? busca.current.texto : "") + e.key.toLowerCase();
      busca.current.ate = agora + 700;
      const achou = itens.findIndex((s) => s.toLowerCase().startsWith(busca.current.texto));
      if (achou >= 0) {
        if (!aberto) setAberto(true);
        setAtivo(achou);
      }
    }
  }

  return (
    <div ref={raiz} className="relative">
      <input type="hidden" name={name} value={valor} />
      <button
        type="button"
        id={`${id}-botao`}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={`${id}-lista`}
        aria-activedescendant={aberto ? `${id}-op-${ativo}` : undefined}
        aria-invalid={invalido || undefined}
        aria-labelledby={rotuloId ? `${rotuloId} ${id}-botao` : undefined}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        onKeyDown={teclado}
        className={`campo flex items-center justify-between gap-3 text-left ${aberto ? "!border-azul shadow-[0_0_0_4px_var(--azul-suave)]" : ""} ${
          invalido ? "!border-vermelho" : ""
        }`}
      >
        <span className={valor ? "text-tinta" : "text-tinta-3"}>{valor || placeholder}</span>
        <ChevronDown className={`size-5 shrink-0 text-azul transition-transform duration-200 ${aberto ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {aberto && (
        <ul
          ref={lista}
          id={`${id}-lista`}
          role="listbox"
          aria-labelledby={`${id}-botao`}
          className="absolute inset-x-0 top-[calc(100%+8px)] z-30 max-h-72 overflow-y-auto rounded-marca-md border border-linha bg-branco p-1.5 shadow-marca-forte motion-safe:animate-[surgir_160ms_ease-out]"
        >
          {grupos.map((g) => (
            <li key={g.grupo} role="presentation">
              <p className="px-3 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-tinta-3">{g.grupo}</p>
              <ul role="group" aria-label={g.grupo}>
                {g.itens.map((s) => {
                  const i = itens.indexOf(s);
                  const escolhido = s === valor;
                  return (
                    <li
                      key={s}
                      id={`${id}-op-${i}`}
                      data-i={i}
                      role="option"
                      aria-selected={escolhido}
                      onPointerMove={() => setAtivo(i)}
                      onClick={() => escolher(i)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-marca-sm px-3 py-2.5 text-[15px] transition-colors ${
                        i === ativo ? "bg-azul-suave text-marinho" : "text-tinta"
                      } ${escolhido ? "font-semibold text-azul" : ""}`}
                    >
                      {s}
                      {escolhido && <Check className="size-4 shrink-0 text-azul" aria-hidden />}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
