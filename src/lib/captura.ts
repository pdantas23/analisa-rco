import { z } from "zod";
import { TODOS_SERVICOS } from "./conteudo";
import { deduzirFonte } from "./origem";
import { normalizarWhatsapp } from "./telefone";

/**
 * Regras da captura, separadas da rota para teste. Ordem obrigatória:
 * honeypot e limite → validação → GRAVA no banco → responde → só então agenda o aviso.
 * Se o aviso falhar, o lead já está salvo (a fila reenvia).
 */

const texto = (max: number) => z.string().max(2000).optional().transform((v) => (v ? v.trim().slice(0, max) || undefined : undefined));

export const EsquemaLead = z.object({
  submission_id: z.uuid(),
  nome: z.string().trim().min(2, "Informe seu nome").max(120),
  whatsapp: z.string().transform((v, ctx) => {
    const n = normalizarWhatsapp(v);
    if (!n) ctx.addIssue({ code: "custom", message: "Informe um WhatsApp válido com DDD" });
    return n ?? "";
  }),
  servico: z.string().refine((v) => TODOS_SERVICOS.includes(v), "Escolha um serviço da lista"),
  website: z.string().optional(), // honeypot
  pagina: texto(500),
  versao_pagina: texto(40),
  utm_source: texto(300),
  utm_medium: texto(300),
  utm_campaign: texto(300),
  utm_content: texto(300),
  utm_term: texto(300),
  gclid: texto(300),
  fbclid: texto(300),
});

export type Resposta = { status: number; corpo: { ok: boolean; erro?: string; campo?: string } };

export type DependenciasCaptura = {
  permitir: (ip: string) => boolean;
  gravar: (payload: Record<string, unknown>) => Promise<{ ok: boolean; lead_id?: string; duplicate?: boolean; error?: string; field?: string }>;
  agendarAviso: () => void;
};

const ERROS: Record<string, string> = {
  invalid_name: "Informe seu nome",
  invalid_whatsapp: "Informe um WhatsApp válido com DDD",
  invalid_service: "Escolha um serviço da lista",
  rate_limited: "Recebemos seus dados há pouco. Em breve o laboratório chama você no WhatsApp.",
};

export async function processarCaptura(corpo: unknown, ip: string, deps: DependenciasCaptura): Promise<Resposta> {
  // Robô que preenche o campo escondido recebe "ok" e nada é gravado (não ensina o robô a desviar).
  if (corpo && typeof corpo === "object" && typeof (corpo as { website?: unknown }).website === "string" && (corpo as { website: string }).website.trim())
    return { status: 200, corpo: { ok: true } };

  if (!deps.permitir(ip)) return { status: 429, corpo: { ok: false, erro: "Muitas tentativas seguidas. Aguarde um minuto e tente de novo." } };

  const p = EsquemaLead.safeParse(corpo);
  if (!p.success) {
    const i = p.error.issues[0];
    return { status: 400, corpo: { ok: false, erro: i.message, campo: String(i.path[0] ?? "") } };
  }
  const { website: _honeypot, ...dados } = p.data;
  void _honeypot;

  const r = await deps.gravar(deduzirFonte(dados));
  if (!r.ok) {
    if (r.error === "rate_limited") return { status: 200, corpo: { ok: true } };
    return { status: 400, corpo: { ok: false, erro: ERROS[r.error ?? ""] ?? "Não foi possível enviar agora. Tente de novo.", campo: r.field } };
  }
  // Envio repetido (duplo clique, reenvio): mesmo lead, nenhum aviso novo.
  if (!r.duplicate) deps.agendarAviso();
  return { status: 200, corpo: { ok: true } };
}
