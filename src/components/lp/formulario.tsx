"use client";

import { useRef, useState } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { SERVICOS } from "@/lib/conteudo";
import { mascararTelefone } from "@/lib/telefone";
import { IconeWhatsapp, Provisorio } from "../marca";

type Estado = { tipo: "parado" } | { tipo: "enviando" } | { tipo: "ok"; nome: string; whatsapp: string } | { tipo: "erro"; texto: string; campo?: string };

const PARAMETROS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"] as const;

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

export function Formulario({ linkWhatsapp }: { linkWhatsapp: string | null }) {
  const [estado, setEstado] = useState<Estado>({ tipo: "parado" });
  const [telefone, setTelefone] = useState("");
  const enviando = useRef(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando.current) return;
    const f = new FormData(e.currentTarget);
    const q = new URLSearchParams(window.location.search);
    const corpo: Record<string, string> = {
      submission_id: idDoEnvio(),
      nome: String(f.get("nome") ?? ""),
      whatsapp: telefone,
      servico: String(f.get("servico") ?? ""),
      website: String(f.get("website") ?? ""),
      pagina: window.location.pathname,
      versao_pagina: "v1",
    };
    for (const p of PARAMETROS) if (q.get(p)) corpo[p] = q.get(p)!;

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
          Em breve a equipe do Analisa chama você no WhatsApp <b className="text-tinta num">{estado.whatsapp}</b> para combinar o melhor horário.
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
      <label className="flex flex-col gap-1.5">
        <span className="flex items-center gap-2 text-sm font-semibold">
          O que você procura <Provisorio texto="Lista provisória" />
        </span>
        <select name="servico" className="campo appearance-none bg-[length:20px] bg-[right_14px_center] bg-no-repeat pr-11" required defaultValue="" aria-invalid={erroEm("servico")}
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230059ad' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}>
          <option value="" disabled>
            Escolha um exame ou consulta
          </option>
          {SERVICOS.map((g) => (
            <optgroup key={g.grupo} label={g.grupo}>
              {g.itens.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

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

      <button className="botao botao-verde mt-1 min-h-14 w-full text-base" disabled={estado.tipo === "enviando"}>
        {estado.tipo === "enviando" ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <IconeWhatsapp className="size-5" />}
        {estado.tipo === "enviando" ? "Enviando" : "Quero que me chamem no WhatsApp"}
      </button>
      <p className="text-center text-xs text-tinta-3">Usamos seus dados só para entrar em contato sobre o seu atendimento.</p>
    </form>
  );
}
