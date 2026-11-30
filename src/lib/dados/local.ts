import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { LeadParaAviso } from "../aviso/mensagem";
import type { Etapa } from "../conteudo";
import type { Indicadores } from "../indicadores";
import { gerarSemente } from "./semente";
import type { LeadPainel, Repositorio, ResultadoAcao, ResultadoCaptura } from "./tipos";

/**
 * Repositório do MODO LOCAL (sem SUPABASE_URL). Mesmas regras das funções *_analisa da
 * migration 001, em memória com cópia num arquivo .local/analisa-dev.json (fora do git).
 * Serve também de espelho testável das regras do SQL (indicadores, fila, etapas).
 */

export type LeadLocal = LeadPainel & {
  submission_id: string;
  contato_id: string;
  compareceu_em: string | null;
  primeira_tentativa_em: string | null;
  aviso_tentativas: number;
  aviso_proxima_em: string | null;
  aviso_reservado_ate: string | null;
  avisado_em: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  gclid: string | null;
  fbclid: string | null;
};
export type Tentativa = { id: string; lead_id: string; usuario_id: string | null; nota: string | null; criado_em: string };
export type Historico = { id: string; lead_id: string; de: string; para: string; motivo: string | null; usuario_id: string | null; criado_em: string };
export type Contato = { id: string; whatsapp: string; nome: string };
export type Banco = { leads: LeadLocal[]; contatos: Contato[]; tentativas: Tentativa[]; historico: Historico[]; numero_comercial: string | null };

const ETAPAS: Etapa[] = ["novo", "em_contato", "agendado", "compareceu", "perdido"];
const RE_WHATS = /^55[1-9][0-9]9?[0-9]{8}$/;
const texto = (v: unknown, limite: number) => {
  const s = typeof v === "string" ? v.trim().slice(0, limite) : "";
  return s || null;
};

export function criarRepositorioLocal(banco: Banco, salvar: () => void = () => {}, agora: () => Date = () => new Date()): Repositorio {
  const iso = () => agora().toISOString();
  const lead = (id: string) => banco.leads.find((l) => l.id === id);

  return {
    async capturarLead(p): Promise<ResultadoCaptura> {
      if (texto(p.website, 300)) return { ok: false, error: "rejected" };
      const sub = typeof p.submission_id === "string" && /^[0-9a-f-]{36}$/i.test(p.submission_id) ? p.submission_id : null;
      if (!sub) return { ok: false, error: "invalid_submission_id" };
      const existente = banco.leads.find((l) => l.submission_id === sub);
      if (existente) return { ok: true, lead_id: existente.id, duplicate: true };
      const nome = (typeof p.nome === "string" ? p.nome : "").trim().replace(/\s+/g, " ");
      if (nome.length < 2 || nome.length > 120) return { ok: false, error: "invalid_name", field: "nome" };
      let w = (typeof p.whatsapp === "string" ? p.whatsapp : "").replace(/\D/g, "");
      if (w.length === 10 || w.length === 11) w = "55" + w;
      if (!RE_WHATS.test(w) || (w.length === 13 && w[4] !== "9")) return { ok: false, error: "invalid_whatsapp", field: "whatsapp" };
      const servico = (typeof p.servico === "string" ? p.servico : "").trim().replace(/\s+/g, " ");
      if (servico.length < 1 || servico.length > 80) return { ok: false, error: "invalid_service", field: "servico" };
      const dezMin = agora().getTime() - 10 * 60_000;
      if (banco.leads.filter((l) => l.whatsapp === w && new Date(l.criado_em).getTime() > dezMin).length >= 3) return { ok: false, error: "rate_limited" };

      let contato = banco.contatos.find((c) => c.whatsapp === w);
      if (contato) contato.nome = nome;
      else banco.contatos.push((contato = { id: randomUUID(), whatsapp: w, nome }));
      const agoraIso = iso();
      const novo: LeadLocal = {
        id: randomUUID(), submission_id: sub, contato_id: contato.id, nome, whatsapp: w, servico,
        etapa: "novo", criado_em: agoraIso, etapa_alterada_em: agoraIso, tentativas: 0, ultima_tentativa_em: null,
        primeira_tentativa_em: null, motivo_perda: null, motivo_perda_outro: null, compareceu_em: null,
        utm_source: texto(p.utm_source, 300), utm_medium: texto(p.utm_medium, 300), utm_campaign: texto(p.utm_campaign, 300),
        gclid: texto(p.gclid, 300), fbclid: texto(p.fbclid, 300),
        aviso_status: "pendente", aviso_tentativas: 0, aviso_ultimo_erro: null, aviso_proxima_em: agoraIso, aviso_reservado_ate: null, avisado_em: null,
      };
      banco.leads.push(novo);
      salvar();
      return { ok: true, lead_id: novo.id, duplicate: false };
    },

    async reservarAvisos(limite, teto): Promise<LeadParaAviso[]> {
      const t = agora().getTime();
      const alvo = banco.leads
        .filter((l) => l.aviso_status !== "enviado" && l.aviso_tentativas < teto && l.aviso_proxima_em && new Date(l.aviso_proxima_em).getTime() <= t
          && (!l.aviso_reservado_ate || new Date(l.aviso_reservado_ate).getTime() < t))
        .sort((a, b) => a.criado_em.localeCompare(b.criado_em))
        .slice(0, Math.max(1, Math.min(limite, 50)));
      for (const l of alvo) l.aviso_reservado_ate = new Date(t + 120_000).toISOString();
      salvar();
      return alvo.map((l) => ({ id: l.id, nome: l.nome, whatsapp: l.whatsapp, servico: l.servico, criado_em: l.criado_em, aviso_tentativas: l.aviso_tentativas }));
    },

    async registrarAviso(id, sucesso, erro, teto, contar) {
      const l = lead(id);
      if (!l || l.aviso_status === "enviado") return;
      if (sucesso) {
        Object.assign(l, { aviso_status: "enviado", aviso_tentativas: l.aviso_tentativas + 1, avisado_em: iso(), aviso_ultimo_erro: null, aviso_proxima_em: null, aviso_reservado_ate: null });
      } else {
        const n = contar ? l.aviso_tentativas + 1 : l.aviso_tentativas;
        const min = Math.min(60, 2 ** Math.max(n, 1));
        Object.assign(l, {
          aviso_status: "erro", aviso_tentativas: n, aviso_ultimo_erro: texto(erro, 300), aviso_reservado_ate: null,
          aviso_proxima_em: n >= teto ? null : new Date(agora().getTime() + min * 60_000).toISOString(),
        });
      }
      salvar();
    },

    async numeroComercial() {
      return banco.numero_comercial;
    },

    async listarLeads() {
      return [...banco.leads].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).map((l) => ({
        id: l.id, nome: l.nome, whatsapp: l.whatsapp, servico: l.servico, etapa: l.etapa, criado_em: l.criado_em,
        etapa_alterada_em: l.etapa_alterada_em, tentativas: l.tentativas, ultima_tentativa_em: l.ultima_tentativa_em,
        motivo_perda: l.motivo_perda, motivo_perda_outro: l.motivo_perda_outro, utm_source: l.utm_source,
        aviso_status: l.aviso_status, aviso_ultimo_erro: l.aviso_ultimo_erro,
      }));
    },

    async moverEtapa(id, etapa, usuario, motivo, outro): Promise<ResultadoAcao> {
      if (!ETAPAS.includes(etapa as Etapa)) return { ok: false, error: "invalid_stage" };
      const l = lead(id);
      if (!l) return { ok: false, error: "not_found" };
      let m = texto(motivo, 80);
      let o = texto(outro, 200);
      if (etapa === "perdido") {
        if (!m) return { ok: false, error: "missing_reason" };
        if (m === "outro" && !o) return { ok: false, error: "missing_other_reason" };
        if (m !== "outro") o = null;
      } else {
        m = null;
        o = null;
      }
      if (l.etapa === etapa && etapa !== "perdido") return { ok: true };
      banco.historico.push({ id: randomUUID(), lead_id: id, de: l.etapa, para: etapa, motivo: o ?? m, usuario_id: usuario, criado_em: iso() });
      Object.assign(l, {
        etapa, etapa_alterada_em: iso(), motivo_perda: m, motivo_perda_outro: o,
        compareceu_em: etapa === "compareceu" ? (l.compareceu_em ?? iso()) : l.compareceu_em,
      });
      salvar();
      return { ok: true };
    },

    async registrarTentativa(id, usuario, nota): Promise<ResultadoAcao> {
      const l = lead(id);
      if (!l) return { ok: false, error: "not_found" };
      l.tentativas += 1;
      l.primeira_tentativa_em ??= iso();
      l.ultima_tentativa_em = iso();
      banco.tentativas.push({ id: randomUUID(), lead_id: id, usuario_id: usuario, nota: texto(nota, 200), criado_em: iso() });
      salvar();
      return { ok: true, tentativas: l.tentativas };
    },

    async indicadores(inicio, fim): Promise<Indicadores> {
      return calcularIndicadores(banco.leads, inicio, fim);
    },
  };
}

/** Espelho exato de indicadores_analisa (migration 001). Divisão por zero = null. */
export function calcularIndicadores(leads: LeadLocal[], inicio: Date, fim: Date): Indicadores {
  const p = leads.filter((l) => new Date(l.criado_em) >= inicio && new Date(l.criado_em) < fim);
  const recebidos = p.length;
  const contatados = p.filter((l) => l.tentativas > 0).length;
  const compareceram = p.filter((l) => l.compareceu_em).length;
  const tempos = p.filter((l) => l.primeira_tentativa_em).map((l) => (new Date(l.primeira_tentativa_em!).getTime() - new Date(l.criado_em).getTime()) / 1000);
  const umaCasa = (v: number) => Math.round(v * 10) / 10;
  const porEtapa = Object.fromEntries(ETAPAS.map((e) => [e, leads.filter((l) => l.etapa === e).length]));
  const origens = new Map<string | null, number>();
  for (const l of p) {
    const o = l.utm_source ? l.utm_source.toLowerCase() : null;
    origens.set(o, (origens.get(o) ?? 0) + 1);
  }
  return {
    recebidos, contatados, compareceram,
    taxa_contato: recebidos ? umaCasa((100 * contatados) / recebidos) : null,
    taxa_conversao: recebidos ? umaCasa((100 * compareceram) / recebidos) : null,
    tempo_primeiro_contato_s: tempos.length ? Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length) : null,
    por_etapa: porEtapa,
    por_origem: [...origens].map(([origem, leads]) => ({ origem, leads })).sort((a, b) => b.leads - a.leads || String(a.origem).localeCompare(String(b.origem))),
  };
}

/* ---------------- Instância do processo (arquivo .local) ---------------- */

const ARQUIVO = path.join(process.cwd(), ".local", "analisa-dev.json");
const global_ = globalThis as unknown as { __analisaLocal?: Repositorio };

export function repositorioLocal(): Repositorio {
  if (global_.__analisaLocal) return global_.__analisaLocal;
  let banco: Banco;
  if (existsSync(ARQUIVO)) banco = JSON.parse(readFileSync(ARQUIVO, "utf8")) as Banco;
  else {
    banco = gerarSemente(new Date());
    mkdirSync(path.dirname(ARQUIVO), { recursive: true });
    writeFileSync(ARQUIVO, JSON.stringify(banco));
  }
  const salvar = () => writeFileSync(ARQUIVO, JSON.stringify(banco));
  global_.__analisaLocal = criarRepositorioLocal(banco, salvar);
  return global_.__analisaLocal;
}
