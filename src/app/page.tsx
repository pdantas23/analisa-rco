import Image from "next/image";
import { ArrowDown, BadgeCheck, MapPin } from "lucide-react";
import fachada from "@/assets/fachada.jpg";
import { Formulario } from "@/components/lp/formulario";
import { Bolhas, Gota, IconeWhatsapp, Provisorio, Sinal } from "@/components/marca";
import { CONFIANCA, NOME_COMPLETO, OFERTA, POSTOS_DE_COLETA, SERVICOS_DESTAQUE } from "@/lib/conteudo";
import { linkWhatsapp } from "@/lib/telefone";

/** Botão de WhatsApp: número do atendimento ainda não definido (PROVISÓRIO, vem do Luis). */
const NUMERO_BOTAO = process.env.NEXT_PUBLIC_WHATSAPP_BOTAO ?? "";
const LINK_WHATSAPP = NUMERO_BOTAO ? linkWhatsapp(NUMERO_BOTAO, "Olá! Vim pelo site e gostaria de atendimento.") : null;

const ICONES = [Gota, Bolhas, Sinal];

export default function Pagina() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca/logo-cor.svg" alt={NOME_COMPLETO} width={168} height={62} className="h-11 w-auto sm:h-12" />
        <a href="#formulario" className="botao botao-pequeno hidden sm:inline-flex">
          {OFERTA.chamada}
        </a>
      </header>

      <main>
        {/* Hero: oferta + foto da sede */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-4 sm:px-6 md:grid-cols-[1.05fr_1fr] md:gap-12 md:pb-20 md:pt-10">
          <div className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-azul-suave px-3 py-1.5 text-sm font-semibold text-azul">
              <span className="size-2 rounded-full bg-verde" aria-hidden /> Oeiras (PI), desde 1999
            </span>
            <h1 className="text-[clamp(2rem,5.2vw,3.5rem)] font-extrabold leading-[1.05] text-marinho">
              {OFERTA.titulo} <Provisorio texto="Texto provisório" />
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-tinta-2">{OFERTA.subtitulo}</p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a href="#formulario" className="botao min-h-14 px-7 text-base">
                {OFERTA.chamada} <ArrowDown className="size-5" aria-hidden />
              </a>
              {LINK_WHATSAPP && (
                <a href={LINK_WHATSAPP} target="_blank" rel="noopener" className="botao botao-claro min-h-14 px-6 text-base">
                  <IconeWhatsapp className="size-5 text-verde" /> Falar no WhatsApp
                </a>
              )}
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-tinta-2">
              {["Calibragem diária", "Controle de qualidade", "4 locais de coleta"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <BadgeCheck className="size-4.5 text-verde" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[620px]">
            <Sinal className="absolute -left-5 -top-5 z-10 size-14 text-verde sm:-left-7 sm:-top-7 sm:size-16" />
            <div className="relative aspect-[1245/881] overflow-hidden rounded-[28px] shadow-marca-forte">
              <Image
                src={fachada}
                alt="Fachada da sede do Analisa em Oeiras, com o logo na parede de pastilhas verdes"
                fill
                priority
                placeholder="blur"
                sizes="(max-width: 768px) 92vw, 620px"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-marinho/75 to-transparent" aria-hidden />
              <p className="absolute bottom-4 left-5 text-sm font-semibold text-branco">Nossa sede própria em Oeiras</p>
            </div>
            <div className="cartao absolute -bottom-6 right-4 flex items-center gap-3 px-4 py-3 sm:-right-5">
              <span className="grid size-10 place-items-center rounded-full bg-verde-suave text-verde">
                <BadgeCheck className="size-6" aria-hidden />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold text-marinho">Equipamentos calibrados</p>
                <p className="text-xs text-tinta-2">todos os dias, antes do primeiro exame</p>
              </div>
            </div>
          </div>
        </section>

        {/* Serviços em destaque */}
        <section className="bg-fundo py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="rotulo flex items-center gap-2">
              O que você encontra aqui <Provisorio />
            </p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold text-marinho sm:text-4xl">Exames e consultas no mesmo lugar, perto de você</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {SERVICOS_DESTAQUE.map((s, i) => {
                const Icone = ICONES[i % ICONES.length];
                return (
                  <article key={s.titulo} className="cartao flex flex-col gap-3 p-6">
                    <span className={`grid size-12 place-items-center rounded-marca-md ${i === 0 ? "bg-vermelho-suave text-vermelho" : i === 1 ? "bg-verde-suave text-verde" : "bg-azul-suave text-azul"}`}>
                      <Icone className="size-6" />
                    </span>
                    <h3 className="text-xl font-bold text-marinho">{s.titulo}</h3>
                    <p className="leading-relaxed text-tinta-2">{s.texto}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Prova de confiança */}
        <section className="relative overflow-hidden bg-marinho py-16 text-branco md:py-24">
          <div className="pointer-events-none absolute -right-10 top-8 hidden grid-cols-3 gap-6 opacity-[0.12] md:grid" aria-hidden>
            {Array.from({ length: 9 }, (_, i) => {
              const Icone = ICONES[i % 3];
              return <Icone key={i} className="size-12 text-menta" />;
            })}
          </div>
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <p className="rotulo !text-menta">Por que o Analisa</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">Rigor técnico em cada exame e atendimento de quem conhece você</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              {CONFIANCA.map((c) => (
                <div key={c.numero} className="border-l-2 border-menta pl-5">
                  <p className="text-3xl font-extrabold text-menta">{c.numero}</p>
                  <p className="mt-2 leading-relaxed text-branco/80">{c.texto}</p>
                </div>
              ))}
            </div>

            <div className="mt-14 grid gap-10 md:grid-cols-2">
              <div>
                <h3 className="text-lg font-bold">Onde coletar</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {POSTOS_DE_COLETA.map((p) => (
                    <li key={p} className="inline-flex items-center gap-1.5 rounded-full bg-branco/10 px-3.5 py-2 text-sm font-medium">
                      <MapPin className="size-4 text-menta" aria-hidden /> {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  Nossa equipe <Provisorio texto="Fotos a receber" />
                </h3>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {["Análises", "Coleta", "Atendimento"].map((t) => (
                    <div key={t} className="flex aspect-[3/4] flex-col items-center justify-end rounded-marca-md bg-branco/10 p-3 text-center text-xs font-medium text-branco/70">
                      <Bolhas className="mb-auto mt-6 size-8 text-branco/25" />
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Formulário */}
        <section id="formulario" className="scroll-mt-4 py-16 md:py-24">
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
            <div className="cartao relative p-6 sm:p-8">
              <Gota className="absolute -top-4 right-8 size-8 text-vermelho" />
              <Formulario linkWhatsapp={LINK_WHATSAPP} />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-linha bg-fundo">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-cor.svg" alt={NOME_COMPLETO} width={130} height={48} className="h-9 w-auto" />
          <p className="text-sm text-tinta-2">
            {NOME_COMPLETO} · Oeiras (PI) · Desde 1999
          </p>
        </div>
      </footer>

      {/* Botão fixo de WhatsApp: sem número definido, leva ao formulário. */}
      <a
        href={LINK_WHATSAPP ?? "#formulario"}
        {...(LINK_WHATSAPP ? { target: "_blank", rel: "noopener" } : {})}
        aria-label="Falar com o Analisa no WhatsApp"
        className="fixed bottom-5 right-5 z-50 grid size-16 place-items-center rounded-full bg-verde text-branco shadow-marca-forte transition-transform hover:scale-105"
      >
        <IconeWhatsapp className="size-8" />
      </a>
    </>
  );
}
