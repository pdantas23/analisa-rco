import Image from "next/image";
import { ArrowRight, Baby, BadgeCheck, Brain, Building2, Droplets, Ear, HeartHandshake, HeartPulse, MapPin, Phone, History, Microscope, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import fachada from "@/assets/fachada.jpg";
import { CartaoVivo } from "@/components/lp/cartao-vivo";
import { FotoParallax } from "@/components/lp/foto-parallax";
import { Formulario } from "@/components/lp/formulario";
import { Bolhas, Gota, IconeInstagram, IconeWhatsapp, Sinal } from "@/components/marca";
import {
  CONFIANCA,
  CONVENIOS,
  ENDERECO,
  ESPECIALIDADES,
  INSTAGRAM,
  NOME_COMPLETO,
  OFERTA,
  QUEM_SOMOS,
  RESPONSAVEL_TECNICO,
  SERVICOS_DESTAQUE,
  TELEFONE,
  WHATSAPP_ATENDIMENTO,
} from "@/lib/conteudo";
import { formatarWhatsapp, linkWhatsapp } from "@/lib/telefone";

/** WhatsApp do atendimento: a variável de ambiente, se preenchida, troca o número padrão. */
const NUMERO_BOTAO = process.env.NEXT_PUBLIC_WHATSAPP_BOTAO || WHATSAPP_ATENDIMENTO.numero;
const LINK_WHATSAPP = NUMERO_BOTAO ? linkWhatsapp(NUMERO_BOTAO, "Olá! Vim pelo site e gostaria de atendimento.") : null;

const ICONES = [Gota, Bolhas, Sinal];
const ICONES_CONFIANCA = [History, Building2, Microscope];

/** Ícone de cada especialidade (a que não estiver aqui usa o estetoscópio). */
const ICONE_ESPECIALIDADE: Record<string, LucideIcon> = {
  Neurocirurgia: Brain,
  Cardiologia: HeartPulse,
  Pediatria: Baby,
  Otorrinolaringologia: Ear,
  Dermatologia: Sparkles,
  Geriatria: HeartHandshake,
  Endocrinologia: Droplets,
};

const MENU = [
  { href: "#especialidades", rotulo: "Especialidades" },
  { href: "#quem-somos", rotulo: "Quem somos" },
  { href: "#convenios", rotulo: "Convênios" },
  ...(RESPONSAVEL_TECNICO ? [{ href: "#responsavel-tecnico", rotulo: "Responsável técnico" }] : []),
];

export default function Pagina() {
  return (
    <>
      <header className="bg-azul">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3.5 py-3 sm:gap-4 sm:px-6 lg:py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-sobre-azul.svg" alt={NOME_COMPLETO} width={168} height={62} className="h-7 w-auto shrink-0 sm:h-11 lg:h-12" />
          <nav aria-label="Seções da página" className="flex min-w-0 items-center gap-[clamp(8px,2.6vw,14px)] overflow-x-auto sm:gap-6 lg:gap-7">
            {MENU.map((m) => (
              <a
                key={m.href}
                href={m.href}
                className="shrink-0 py-2 text-[clamp(11px,3.2vw,13.5px)] font-semibold text-branco/85 transition-colors hover:text-branco sm:text-sm"
              >
                {m.rotulo}
              </a>
            ))}
          </nav>
          <a href="#formulario" className="botao botao-claro botao-pequeno hidden shrink-0 lg:inline-flex">
            {OFERTA.chamada}
          </a>
        </div>
      </header>

      <main>
        {/* Hero: oferta + foto da sede */}
        <div className="relative overflow-hidden bg-gradient-to-b from-branco via-azul-suave/60 to-fundo">
          {/* Fundo do hero: brilhos suaves nas cores da marca, malha de pontos e formas do padrão gráfico */}
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="absolute -left-40 -top-40 size-[520px] rounded-full bg-[radial-gradient(circle,rgb(0_89_173/0.16),transparent_65%)]" />
            <div className="absolute -right-32 top-1/3 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(29_179_121/0.14),transparent_65%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(rgb(0_89_173/0.13)_1.2px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_40%,black,transparent)]" />
            <Bolhas className="absolute -left-10 bottom-6 hidden size-40 text-azul/[0.06] md:block" />
            <Gota className="absolute right-[8%] top-6 hidden size-24 text-verde/[0.10] md:block" />
          </div>
        <section className="relative mx-auto grid max-w-7xl items-center gap-20 px-4 pb-14 pt-14 sm:px-6 md:grid-cols-[1fr_1.15fr] md:gap-16 md:pb-20 md:pt-20">
          <div className="flex flex-col items-center gap-6 text-center">
            <h1 className="text-[clamp(2rem,5.2vw,3.5rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-azul">
              {OFERTA.titulo}
            </h1>
            <p className="text-lg leading-relaxed text-tinta-2">{OFERTA.subtitulo}</p>
            <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              <a href="#formulario" className="botao botao-brilho min-h-14 px-7 text-base">
                {OFERTA.chamada}
              </a>
              {LINK_WHATSAPP && (
                <a href={LINK_WHATSAPP} target="_blank" rel="noopener" className="botao botao-claro min-h-14 px-6 text-base">
                  <IconeWhatsapp className="size-5 text-verde" /> Falar no WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full">
            <Sinal className="absolute -left-3 -top-12 z-10 size-10 text-verde md:-left-[38px] md:-top-[38px] md:size-12" />
            <div className="relative aspect-[1245/881] overflow-hidden rounded-[28px] border-[6px] border-verde shadow-marca-forte">
              <Image
                src={fachada}
                alt="Fachada da sede da Analisa em Oeiras, com o logo na parede de pastilhas verdes"
                fill
                priority
                placeholder="blur"
                sizes="(max-width: 768px) 92vw, 760px"
                className="object-cover"
              />
            </div>
          </div>
        </section>
        </div>

        {/* Serviços em destaque */}
        <section className="bg-fundo py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="rotulo flex items-center gap-2">
              O que você encontra aqui
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-marinho sm:text-4xl">Exames e consultas no mesmo lugar, perto de você</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {SERVICOS_DESTAQUE.map((s, i) => {
                const Icone = ICONES[i % ICONES.length];
                return (
                  <article key={s.titulo} className="cartao flex flex-col gap-3 p-6">
                    <h3 className="flex items-center gap-3 text-xl font-bold text-marinho">
                      <Icone className={`size-7 shrink-0 ${i === 0 ? "text-vermelho" : i === 1 ? "text-verde" : "text-azul"}`} />
                      {s.titulo}
                    </h3>
                    <p className="leading-relaxed text-tinta-2">{s.texto}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Especialidades médicas da clínica */}
        <section id="especialidades" className="scroll-mt-4 bg-branco py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="rotulo">Especialidades</p>
            <h2 className="mt-2 text-3xl font-extrabold text-marinho sm:text-4xl">Médicos especialistas na nossa sede</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ESPECIALIDADES.map((e, i) => (
                <article
                  key={e.nome}
                  className={`cartao flex flex-col gap-3 p-6 ${i === ESPECIALIDADES.length - 1 && ESPECIALIDADES.length % 3 === 1 ? "lg:col-start-2" : ""}`}
                >
                  <h3 className="flex items-center gap-3 text-xl font-bold text-marinho">
                    {(() => {
                      const Icone = ICONE_ESPECIALIDADE[e.nome] ?? Stethoscope;
                      return <Icone className="size-6 shrink-0 text-verde" aria-hidden />;
                    })()}
                    {e.nome}
                  </h3>
                  <p className="leading-relaxed text-tinta-2">{e.texto}</p>
                </article>
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <a href="#formulario" className="botao botao-brilho min-h-14 px-7 text-base">
                Quero marcar uma consulta
              </a>
            </div>
          </div>
        </section>

        {/* Quem somos */}
        <section id="quem-somos" className="scroll-mt-4 bg-fundo py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-3xl">
              <p className="rotulo">Quem somos</p>
              <h2 className="mt-2 text-3xl font-extrabold text-marinho sm:text-4xl">Mais de 25 anos cuidando de Oeiras e região</h2>
              <p className="mt-6 text-lg leading-relaxed text-tinta-2">{QUEM_SOMOS}</p>
            </div>
          </div>
        </section>

        {/* Convênios */}
        <section id="convenios" className="scroll-mt-4 bg-branco py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="rotulo text-center">Convênios</p>
            <h2 className="mt-2 flex items-center justify-center gap-3 text-center text-3xl font-extrabold text-marinho sm:text-4xl">
              <BadgeCheck className="size-8 shrink-0 text-verde" aria-hidden />
              Convênios atendidos
            </h2>
          </div>
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            {/* flex-wrap centralizado: no celular ficam 2 por linha e o 5º fica sozinho no meio */}
            <ul className="mt-10 flex flex-wrap justify-center gap-4" aria-label="Convênios atendidos">
              {CONVENIOS.map((c) => (
                <li
                  key={c.nome}
                  className="grid h-28 w-[calc(50%-0.5rem)] place-items-center rounded-marca-md border border-linha bg-branco px-5 shadow-marca lg:w-[calc(20%-0.8rem)]"
                >
                  {c.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.logo} alt={c.nome} loading="lazy" className="max-h-14 w-auto max-w-full object-contain" />
                  ) : (
                    <span className="text-lg font-extrabold tracking-wide text-marinho">{c.nome}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
            <p className="mt-10 text-lg leading-relaxed text-tinta-2">
              Não tem convênio? <strong className="text-marinho">Atendemos particular</strong>, com o mesmo cuidado e a mesma
              agilidade nos resultados.
            </p>
          </div>
        </section>

        {/* Por que a Analisa: foto da sede ao fundo com véu azul, curva branca e cards por cima */}
        <section className="relative overflow-hidden bg-azul-suave pt-16 md:pt-24">
          {/* A faixa azul termina antes do fim da seção, escondida pela curva: a borda de baixo
              da seção é só azul-claro, sem fresta de outra cor na emenda com o formulário. */}
          <div className="absolute inset-x-0 bottom-16 top-0 overflow-hidden bg-marinho" aria-hidden>
            <FotoParallax src={fachada} className="opacity-25" />
            <div className="absolute inset-0 bg-gradient-to-b from-marinho/70 via-marinho/60 to-azul/50" />
          </div>
          <div className="absolute -inset-x-[20%] bottom-0 h-44 rounded-t-[50%] bg-azul-suave md:h-56" aria-hidden />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6 md:pb-24">
            <p className="rotulo !text-menta">Por que a Analisa</p>
            <h2 className="mt-2 text-3xl font-extrabold text-branco sm:text-4xl">Rigor técnico em cada exame e atendimento de quem conhece você</h2>
            <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-8">
              {CONFIANCA.map((c, i) => {
                const Icone = ICONES_CONFIANCA[i % ICONES_CONFIANCA.length];
                return (
                  <CartaoVivo
                    key={c.titulo}
                    className="group relative flex h-full flex-col items-start gap-4 overflow-hidden rounded-marca-md bg-branco p-8 shadow-marca-forte transition duration-200 ease-in-out [@media(hover:none)]:transition-transform hover:bg-azul has-focus-visible:bg-azul data-ativo:bg-azul motion-safe:[@media(hover:hover)]:[div:hover>&]:-translate-y-2 motion-safe:data-ativo:-translate-y-2 motion-safe:has-focus-visible:-translate-y-2"
                  >
                    <h3 className="relative z-10 text-xl font-bold text-marinho transition-colors duration-0 delay-100 [@media(hover:none)]:delay-0 group-hover:text-branco group-has-focus-visible:text-branco group-data-ativo:text-branco">{c.titulo}</h3>
                    <p className="relative z-10 leading-relaxed text-tinta-2 transition-colors duration-0 delay-100 [@media(hover:none)]:delay-0 group-hover:text-branco/85 group-has-focus-visible:text-branco/85 group-data-ativo:text-branco/85">{c.texto}</p>
                    <a href="#formulario" className="botao botao-claro botao-pequeno relative z-10 mt-auto">
                      {OFERTA.chamada}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 group-data-ativo:translate-x-1" aria-hidden />
                    </a>
                    <Icone
                      className="pointer-events-none absolute -bottom-2 -right-2 z-0 size-24 text-azul/[0.07] transition duration-500 ease-out group-hover:text-menta/20 group-data-ativo:text-menta/20 motion-safe:group-hover:-rotate-12 motion-safe:group-hover:scale-110 motion-safe:group-data-ativo:-rotate-12 motion-safe:group-data-ativo:scale-110"
                      strokeWidth={1}
                      aria-hidden
                    />
                  </CartaoVivo>
                );
              })}
            </div>
          </div>
        </section>

        {/* Responsável técnico: só aparece quando os dados chegarem (RESPONSAVEL_TECNICO em conteudo.ts) */}
        {RESPONSAVEL_TECNICO && (
          <section id="responsavel-tecnico" className="scroll-mt-4 bg-branco py-16 md:py-20">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <p className="rotulo">Responsável técnico</p>
              <div className="cartao mt-4 p-6 sm:p-8">
                <h2 className="text-2xl font-extrabold text-marinho sm:text-3xl">{RESPONSAVEL_TECNICO.nome}</h2>
                <p className="mt-1 font-semibold text-azul num">{RESPONSAVEL_TECNICO.registro}</p>
                <ul className="mt-5 flex flex-col gap-2.5">
                  {RESPONSAVEL_TECNICO.qualificacao.map((q) => (
                    <li key={q} className="flex gap-3 text-tinta-2">
                      <BadgeCheck className="mt-0.5 size-5 shrink-0 text-verde" aria-hidden />
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Formulário */}
        <section id="formulario" className="scroll-mt-4 bg-azul-suave py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-[1fr_1.05fr] md:items-center md:gap-16">
            <div>
              <p className="rotulo">Atendimento pelo WhatsApp</p>
              <h2 className="mt-2 text-3xl font-extrabold text-marinho sm:text-4xl">Deixe seu contato e a gente chama você</h2>
              <ol className="mt-8 flex flex-col gap-5">
                {[
                  ["Você envia seus dados", "Nome, WhatsApp e o que você procura. Leva menos de um minuto."],
                  ["A equipe chama no WhatsApp", "Para tirar dúvidas e explicar o preparo, se o exame pedir."],
                  ["Você escolhe o horário", "Na sede em Oeiras ou no local de coleta mais perto."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-azul text-sm font-bold text-branco num">{i + 1}</span>
                    <div>
                      <p className="font-bold text-marinho">{t}</p>
                      <p className="text-tinta-2">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative rounded-marca bg-branco p-6 shadow-marca-forte ring-1 ring-linha sm:p-8">
              <Gota className="absolute -top-4 right-8 size-8 text-vermelho" />
              <Formulario linkWhatsapp={LINK_WHATSAPP} />
            </div>
          </div>
        </section>
      </main>

      {/* O rodapé fica acima do botão flutuante (z-60 &gt; z-50): ao chegar no fim da página o botão
          passa por baixo dele, e não precisa sobrar margem para não cobrir o texto. O WhatsApp está nos contatos. */}
      <footer className="relative z-[60] border-t border-linha bg-fundo">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 pb-6 pt-8 text-center sm:px-6 md:gap-4 md:pb-12 md:pt-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-cor.svg" alt={NOME_COMPLETO} width={130} height={48} className="h-8 w-auto md:h-10" />
          {/* No celular o endereço ocupa a linha toda e os contatos dividem as linhas de baixo */}
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2.5 text-sm md:flex-col md:items-center md:gap-3 md:text-base">
            {[
              { href: ENDERECO.link, icone: <MapPin className="size-4 shrink-0 text-vermelho md:size-5" aria-hidden />, texto: ENDERECO.texto, fora: true },
              { href: TELEFONE.link, icone: <Phone className="size-4 shrink-0 text-azul md:size-5" aria-hidden />, texto: TELEFONE.texto, fora: false },
              ...(LINK_WHATSAPP
                ? [{ href: LINK_WHATSAPP, icone: <IconeWhatsapp className="size-4 shrink-0 text-verde md:size-5" />, texto: `${NUMERO_BOTAO === WHATSAPP_ATENDIMENTO.numero ? WHATSAPP_ATENDIMENTO.texto : formatarWhatsapp(NUMERO_BOTAO)}`, fora: true }]
                : []),
              { href: INSTAGRAM.link, icone: <IconeInstagram className="size-4 shrink-0 md:size-5" />, texto: INSTAGRAM.usuario, fora: true },
            ].map((l, i) => (
              <li key={l.href} className={i === 0 ? "basis-full md:basis-auto" : undefined}>
                <a
                  href={l.href}
                  {...(l.fora ? { target: "_blank", rel: "noopener" } : {})}
                  className="inline-flex items-center gap-2 leading-none font-semibold text-marinho transition-colors hover:text-azul"
                >
                  {l.icone}
                  <span className="num">{l.texto}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 w-full border-t border-linha pt-4 text-xs text-tinta-3 md:mt-4 md:pt-6 md:text-sm">
            © {new Date().getFullYear()} {NOME_COMPLETO}. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* Botão fixo de WhatsApp (sem número, levaria ao formulário). */}
      <a
        href={LINK_WHATSAPP ?? "#formulario"}
        {...(LINK_WHATSAPP ? { target: "_blank", rel: "noopener" } : {})}
        aria-label="Falar com a Analisa no WhatsApp"
        className="fixed bottom-5 right-5 z-50 grid size-16 place-items-center rounded-full bg-verde text-branco shadow-marca-forte transition-transform hover:scale-105"
      >
        <IconeWhatsapp className="size-8" />
      </a>
    </>
  );
}
