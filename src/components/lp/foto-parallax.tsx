"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";

/**
 * Foto de fundo com parallax: enquanto a seção passa pela tela, a foto anda mais
 * devagar que a página (fator `velocidade`). Fica parada para quem pediu menos movimento.
 */
export function FotoParallax({ src, velocidade = 0.35, className = "" }: { src: StaticImageData; velocidade?: number; className?: string }) {
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caixa.current;
    const secao = el?.parentElement;
    if (!el || !secao) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let quadro = 0;
    const atualizar = () => {
      quadro = 0;
      const r = secao.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      // 0 quando o centro da seção está no centro da tela
      const deslocamento = (r.top + r.height / 2 - window.innerHeight / 2) * -velocidade;
      el.style.transform = `translate3d(0, ${deslocamento.toFixed(1)}px, 0)`;
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, [velocidade]);

  return (
    <div ref={caixa} className="pointer-events-none absolute inset-x-0 -inset-y-[30%] will-change-transform" aria-hidden>
      <Image src={src} alt="" fill sizes="100vw" placeholder="blur" className={`object-cover ${className}`} />
    </div>
  );
}
