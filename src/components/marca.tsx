import { useId } from "react";
/**
 * Elementos do padrão gráfico do manual (página 12): gota, bolhas e sinal.
 * Desenhados em SVG simples para usar como ícones e decoração discreta.
 */
type P = { className?: string; title?: string };

export function Gota({ className, title }: P) {
  return (
    <svg viewBox="0 0 24 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d="M12 0c-1.6 5.3-5.4 9.6-8.3 14.6C1.1 19.1 1 21 1 22.4 1 28 5.6 32 12 32s11-4 11-9.6c0-1.4-.1-3.3-2.7-7.8C17.4 9.6 13.6 5.3 12 0Z" fill="currentColor" />
    </svg>
  );
}

export function Bolhas({ className, title }: P) {
  return (
    <svg viewBox="0 0 34 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <mask id="bolhas-recorte">
        <rect width="34" height="32" fill="white" />
        <circle cx="26.5" cy="7.5" r="7.5" fill="black" />
      </mask>
      <circle cx="13" cy="18.5" r="13" fill="currentColor" mask="url(#bolhas-recorte)" />
      <circle cx="26.5" cy="7.5" r="6" fill="currentColor" />
    </svg>
  );
}

export function Sinal({ className, title }: P) {
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d="M32 0v7C18.2 7 7 18.2 7 32H0C0 14.3 14.3 0 32 0Z" fill="currentColor" />
      <path d="M32 14v7c-6.1 0-11 4.9-11 11h-7c0-9.9 8.1-18 18-18Z" fill="currentColor" />
    </svg>
  );
}

/** Selo de conteúdo provisório: aparece só fora de produção (ou com NEXT_PUBLIC_MOSTRAR_PROVISORIO=1). */
export function Provisorio({ texto = "Provisório" }: { texto?: string }) {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_MOSTRAR_PROVISORIO !== "1") return null;
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-vermelho/60 bg-vermelho-suave px-2 py-0.5 align-middle text-[11px] font-semibold tracking-normal text-vermelho">
      {texto}
    </span>
  );
}

export function IconeWhatsapp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.4-.9 2.2 0 .9.4 1.8 1 2.6 1 1.4 2.3 2.6 3.9 3.3 1.4.6 2 .7 2.7.6.8-.1 1.6-.7 1.8-1.3.2-.4.2-.9.1-1.1l-.4-.3Z"
      />
    </svg>
  );
}

export function IconeInstagram({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke={`url(#${id})`} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset="0.3" stopColor="#FA7E1E" />
          <stop offset="0.55" stopColor="#D62976" />
          <stop offset="0.8" stopColor="#962FBF" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill={`url(#${id})`} />
    </svg>
  );
}
