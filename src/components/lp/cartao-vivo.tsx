"use client";

import { useEffect, useRef } from "react";

/**
 * Card que, em tela de toque (sem mouse), liga o mesmo efeito do hover durante a rolagem.
 * Só UM card fica aceso por vez: o que tem o centro mais perto do meio da tela, desde que
 * esteja perto o bastante. A posição é medida numa caixa externa parada (o card aceso sobe,
 * e medir o próprio card fazia a escolha ficar trocando) e o card aceso só perde a vez
 * quando outro fica claramente mais perto (folga), para não piscar na fronteira. Marca `data-ativo` no card; o estilo usa `data-ativo:` e
 * `group-data-ativo:` junto com `hover:`.
 */
const cartoes = new Set<HTMLElement>(); // caixas externas; o card é o primeiro filho
let quadro = 0;
let aceso: HTMLElement | null = null;
const FOLGA = 48; // px que outro card precisa estar mais perto do meio para tomar a vez
const ESPERA = 180; // ms que o card precisa ficar como o mais perto do meio antes de acender
let candidato: HTMLElement | null = null;
let relogio: ReturnType<typeof setTimeout> | undefined;

function pintar() {
  for (const el of cartoes) {
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) continue;
    if (el === aceso) card.dataset.ativo = "";
    else delete card.dataset.ativo;
  }
}

function escolher() {
  quadro = 0;
  const meio = window.innerHeight / 2;
  const limite = window.innerHeight * 0.3; // fora dessa distância do meio, nenhum acende
  const distancia = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return Math.abs(r.top + r.height / 2 - meio);
  };
  let melhor: HTMLElement | null = null;
  let menor = Infinity;
  for (const el of cartoes) {
    const d = distancia(el);
    if (d < menor) {
      menor = d;
      melhor = el;
    }
  }
  if (aceso && aceso !== melhor && cartoes.has(aceso) && distancia(aceso) - menor < FOLGA && distancia(aceso) <= limite) {
    melhor = aceso;
    menor = distancia(aceso);
  }
  const escolhido = melhor && menor <= limite ? melhor : null;
  if (escolhido === aceso) {
    // nada muda; cancela troca pendente se o atual voltou a ser o melhor
    candidato = null;
    clearTimeout(relogio);
    return;
  }
  if (escolhido === null) {
    // saiu da área: apaga na hora, sem esperar
    candidato = null;
    clearTimeout(relogio);
    aceso = null;
    pintar();
    return;
  }
  // rolagem rápida passa por vários cards: só acende o que ficar no meio por um instante
  if (escolhido !== candidato) {
    candidato = escolhido;
    clearTimeout(relogio);
    relogio = setTimeout(() => {
      aceso = candidato;
      candidato = null;
      pintar();
    }, ESPERA);
  }
}

function agendar() {
  if (!quadro) quadro = requestAnimationFrame(escolher);
}

export function CartaoVivo({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: none)").matches) return;
    cartoes.add(el);
    if (cartoes.size === 1) {
      window.addEventListener("scroll", agendar, { passive: true });
      window.addEventListener("resize", agendar);
    }
    agendar();
    return () => {
      cartoes.delete(el);
      if (aceso === el) aceso = null;
      if (candidato === el) {
        candidato = null;
        clearTimeout(relogio);
      }
      const card = el.firstElementChild as HTMLElement | null;
      if (card) delete card.dataset.ativo;
      if (cartoes.size === 0) {
        window.removeEventListener("scroll", agendar);
        window.removeEventListener("resize", agendar);
      }
    };
  }, []);

  return (
    <div ref={ref} className="h-full">
      <article className={className}>{children}</article>
    </div>
  );
}
