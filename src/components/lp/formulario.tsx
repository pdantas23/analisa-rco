"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { SERVICOS } from "@/lib/conteudo";
import { guardarOrigem, origemParaEnvio } from "@/lib/origem";
import { mascararTelefone } from "@/lib/telefone";
import { IconeWhatsapp } from "../marca";
import { Seletor } from "./seletor";

type Estado = { tipo: "parado" } | { tipo: "enviando" } | { tipo: "ok"; nome: string; whatsapp: string } | { tipo: "erro"; texto: string; campo?: string };


/** O mesmo envio reaproveita o mesmo id (duplo clique ou reenvio não criam lead repetido). */
function idDoEnvio(): string {
  try {
    const salvo = sessionStorage.getItem("analisa_envio");
    if (salvo) return salvo;
    const novo = crypto.randomUUID();
    sessionStorage.setItem("analisa_envio", novo);
    return novo;
  } catch {
    return crypto.randomUUID();
  }
}

/** localStorage quando existe; sem ele (bloqueado), um vazio que não guarda nada. */
function armazenamento(): Pick<Storage, "getItem" | "setItem" | "removeItem"> {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  }
}

export function Formulario({ linkWhatsapp }: { linkWhatsapp: string | null }) {
  const [estado, setEstado] = useState<Estado>({ tipo: "parado" });
  const [telefone, setTelefone] = useState("");
  const enviando = useRef(false);

  // Guarda a origem já na chegada: quem envia depois, sem o link do anúncio, não a perde.
  useEffect(() => guardarOrigem(window.location.search, armazenamento()), []);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando.current) return;
    const f = new FormData(e.currentTarget);
    const corpo: Record<string, string> = {
      submission_id: idDoEnvio(),
      nome: String(f.get("nome") ?? ""),
      whatsapp: telefone,
      servico: String(f.get("servico") ?? ""),
      website: String(f.get("website") ?? ""),
      pagina: window.location.pathname,
      versao_pagina: "v1",
    };
    Object.assign(corpo, origemParaEnvio(window.location.search, armazenamento()));
    if (!corpo.servico) {
      setEstado({ tipo: "erro", texto: "Escolha o exame ou a consulta que você procura.", campo: "servico" });
      return;
    }

    enviando.current = true;
    setEstado({ tipo: "enviando" });
    try {
      const r = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; erro?: string; campo?: string };
      if (!r.ok || !j.ok) {
        setEstado({ tipo: "erro", texto: j.erro ?? "Não foi possível enviar agora. Tente de novo.", campo: j.campo });
        return;
      }
      try {
        sessionStorage.removeItem("analisa_envio");
      } catch {}
      setEstado({ tipo: "ok", nome: corpo.nome.trim().split(" ")[0], whatsapp: telefone });
    } catch {
      setEstado({ tipo: "erro", texto: "Sem conexão agora. Confira a internet e tente de novo." });
    } finally {
      enviando.current = false;
    }
  }

  if (estado.tipo === "ok")
    return (
      <div className="flex flex-col items-start gap-4 py-2" role="status">
        <CheckCircle2 className="size-12 text-verde" aria-hidden />
        <h3 className="text-2xl font-extrabold text-marinho">Recebemos seu contato, {estado.nome}!</h3>
        <p className="text-tinta-2">
          Em breve a equipe da Analisa chama você no WhatsApp <b className="text-tinta num">{estado.whatsapp}</b> para combinar o melhor horário.
        </p>
        {linkWhatsapp && (
          <a href={linkWhatsapp} target="_blank" rel="noopener" className="botao botao-claro">
            <IconeWhatsapp className="size-5 text-verde" /> Prefere falar agora? Chame no WhatsApp
          </a>
        )}
      </div>
    );

  const erroEm = (c: string) => estado.tipo === "erro" && estado.campo === c;

  return (
    <form onSubmit={enviar} noValidate={false} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Seu nome</span>
        <input name="nome" className="campo" autoComplete="name" required minLength={2} maxLength={120} placeholder="Como podemos chamar você" aria-invalid={erroEm("nome")} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">WhatsApp com DDD</span>
        <input
          name="whatsapp"
          className="campo num"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          required
          placeholder="(89) 99999-9999"
          value={telefone}
          onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
          aria-invalid={erroEm("whatsapp")}
        />
      </label>
      {/* div, não label: dentro de um label, o clique numa opção "clicava" o botão de novo e a lista reabria. */}
      <div className="flex flex-col gap-1.5">
        <span id="rotulo-servico" className="flex items-center gap-2 text-sm font-semibold">
          O que você procura
        </span>
        <Seletor
          rotuloId="rotulo-servico"
          name="servico"
          grupos={SERVICOS}
          placeholder="Escolha um exame ou consulta"
          invalido={erroEm("servico")}
          onEscolher={() => {
            if (erroEm("servico")) setEstado({ tipo: "parado" });
          }}
        />
      </div>

      {/* Campo escondido contra robô: pessoa não vê nem preenche. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {estado.tipo === "erro" && (
        <p role="alert" className="rounded-marca-sm bg-vermelho-suave px-4 py-3 text-sm font-medium text-vermelho">
          {estado.texto}
        </p>
      )}

      <button className="botao botao-destaque mt-1 min-h-14 w-full text-base" disabled={estado.tipo === "enviando"}>
        {estado.tipo === "enviando" ? (
          <>
            <LoaderCircle className="size-5 animate-spin" aria-hidden /> Enviando
          </>
        ) : (
          <>
            Quero ser atendido <ArrowRight className="seta size-5" aria-hidden />
          </>
        )}
      </button>
      <p className="text-center text-xs text-tinta-3">Usamos seus dados só para entrar em contato sobre o seu atendimento.</p>
    </form>
  );
}
