import { randomUUID } from "node:crypto";
import { TODOS_SERVICOS, type Etapa } from "../conteudo";
import { passouUmDiaUtil } from "../dia-util";
import type { Banco, LeadLocal } from "./local";

/**
 * Dados de exemplo do MODO LOCAL: leads de Oeiras e região (DDD 89) nos últimos 60 dias (mais ~9 de hoje),
 * espalhados pelas 5 etapas, com tentativas, origens Meta/Google e alguns sem campanha.
 * Semente fixa: os mesmos dados toda vez que o arquivo .local é recriado.
 */

function gerador(semente: number) {
  let a = semente >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const um = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)];
  const pesado = <T,>(o: readonly (readonly [T, number])[]) => {
    let x = r() * o.reduce((s, [, p]) => s + p, 0);
    for (const [v, p] of o) if ((x -= p) <= 0) return v;
    return o[o.length - 1][0];
  };
  return { r, um, pesado };
}

const NOMES = ["Maria", "José", "Antônia", "Francisco", "Raimunda", "João", "Francisca", "Luzia", "Ana Clara", "Pedro", "Joana", "Carlos", "Iara", "Valdirene", "Edileuza", "Josué", "Cícero", "Marta", "Rafael", "Socorro", "Lucas", "Teresa", "Benedito", "Larissa", "Emanuel", "Rosângela", "Gabriel", "Conceição", "Davi", "Patrícia"];
const SOBRENOMES = ["Sousa", "Rocha", "Moura", "Carvalho", "Ibiapina", "Barros", "Nunes", "Leal", "Rodrigues", "Santos", "Araújo", "Batista", "Pereira", "Lima", "Oliveira", "Martins"];
const NOTAS = ["Não atendeu", "Pediu para chamar à tarde", "Mensagem enviada", "Vai confirmar com a família", "Perguntou sobre o preparo do exame", null, null];
const MOTIVOS = ["nao_respondeu", "fez_em_outro_lugar", "desistiu", "numero_errado", "outro"] as const;
const H = 3600_000;
const TOTAL = 320; // ~5 por dia útil em 60 dias
const HOJE = 9; // leads de hoje, para o gráfico por hora

export function gerarSemente(agora: Date): Banco {
  const g = gerador(1999);
  const t0 = agora.getTime();
  const leads: LeadLocal[] = [];
  const banco: Banco = { leads, contatos: [], tentativas: [], historico: [], numero_comercial: "5589999990000" };

  const horaLocalAgora = new Date(t0 - 3 * H).getUTCHours();
  for (let i = 0; i < TOTAL; i++) {
    // Os primeiros saem de hoje (para o gráfico por hora); o resto nos últimos 60 dias,
    // mais recentes que antigos, com menos movimento no fim de semana. Horário 7h às 21h (UTC-3).
    let diasAtras = i < HOJE ? 0 : 1 + Math.floor(Math.pow(g.r(), 1.25) * 59);
    const semana = () => new Date(t0 - 3 * H - diasAtras * 24 * H).getUTCDay();
    for (let tenta = 0; tenta < 3 && i >= HOJE && (semana() === 0 || (semana() === 6 && g.r() < 0.5)); tenta++)
      diasAtras = 1 + Math.floor(Math.pow(g.r(), 1.25) * 59);
    const base = new Date(t0 - diasAtras * 24 * H);
    // Picos no meio da manhã e no começo da noite, quando o anúncio mais roda.
    const hora = i < HOJE
      ? 7 + Math.floor(g.r() * Math.max(1, horaLocalAgora - 7))
      : g.pesado([[7, 2], [8, 4], [9, 7], [10, 8], [11, 6], [12, 3], [13, 3], [14, 4], [15, 4], [16, 4], [17, 5], [18, 7], [19, 8], [20, 6], [21, 3]] as const);
    base.setUTCHours(hora + 3, Math.floor(g.r() * 60), 0, 0); // UTC-3
    let criado = base.getTime();
    if (criado > t0 - 20 * 60_000) criado = t0 - (20 + i) * 60_000;

    const nome = `${g.um(NOMES)} ${g.um(SOBRENOMES)}`;
    const whatsapp = `55899${String(80000000 + Math.floor(g.r() * 19999999)).slice(0, 8)}`;
    const origem = g.pesado([["meta", 55], ["google", 30], [null, 15]] as const);
    const idadeDias = (t0 - criado) / (24 * H);

    // Etapa coerente com a idade do lead.
    const etapa: Etapa = idadeDias < 1
      ? g.pesado([["novo", 6], ["em_contato", 3], ["agendado", 1]] as const)
      : idadeDias < 4
        ? g.pesado([["novo", 2], ["em_contato", 4], ["agendado", 3], ["perdido", 1]] as const)
        : g.pesado([["em_contato", 1], ["agendado", 2], ["compareceu", 5], ["perdido", 2]] as const);

    const tentativas = etapa === "novo" ? (g.r() < 0.25 ? 1 : 0) : 1 + Math.floor(g.r() * 3);
    const primeira = tentativas ? criado + (0.3 + g.r() * (g.r() < 0.8 ? 4 : 20)) * H : null;
    const alterada = etapa === "novo" ? criado : Math.min(t0 - 5 * 60_000, (primeira ?? criado) + (0.5 + g.r() * 30) * H);
    const iso = (ms: number) => new Date(ms).toISOString();
    const id = randomUUID();
    const contatoId = randomUUID();
    banco.contatos.push({ id: contatoId, whatsapp, nome });

    const perdido = etapa === "perdido";
    const motivo = perdido ? g.um(MOTIVOS) : null;
    const avisoErro = i === 3 || i === 11; // dois avisos com falha, para o marcador da RCO
    leads.push({
      id, submission_id: randomUUID(), contato_id: contatoId, nome, whatsapp,
      servico: g.pesado(TODOS_SERVICOS.map((s, k) => [s, k === 0 ? 5 : s === "Consulta médica" ? 6 : 2] as const)),
      etapa, criado_em: iso(criado), etapa_alterada_em: iso(alterada),
      tentativas, primeira_tentativa_em: primeira ? iso(primeira) : null,
      ultima_tentativa_em: primeira ? iso(Math.min(t0 - 60_000, primeira + (tentativas - 1) * 5 * H)) : null,
      motivo_perda: motivo, motivo_perda_outro: motivo === "outro" ? "Mudou de cidade" : null,
      compareceu_em: etapa === "compareceu" ? iso(alterada) : null,
      utm_source: origem, utm_medium: origem ? "cpc" : null, utm_campaign: origem ? `analisa-${origem}-consultas` : null,
      gclid: origem === "google" ? `gclid-exemplo-${i}` : null, fbclid: origem === "meta" ? `fbclid-exemplo-${i}` : null,
      aviso_status: avisoErro ? "erro" : "enviado", aviso_tentativas: avisoErro ? 3 : 1,
      aviso_ultimo_erro: avisoErro ? "Evolution HTTP 500: instância desconectada" : null,
      aviso_proxima_em: avisoErro ? iso(t0 + 30 * 60_000) : null, aviso_reservado_ate: null,
      avisado_em: avisoErro ? null : iso(criado + 30_000),
    });

    for (let k = 0; k < tentativas; k++)
      banco.tentativas.push({ id: randomUUID(), lead_id: id, usuario_id: null, nota: g.um(NOTAS), criado_em: iso(primeira! + k * 5 * H) });
    if (etapa !== "novo")
      banco.historico.push({ id: randomUUID(), lead_id: id, de: "novo", para: etapa, motivo: motivo === "outro" ? "Mudou de cidade" : motivo, usuario_id: null, criado_em: iso(alterada) });
  }

  // Garante exemplos visíveis no painel: um lead em Novo parado há mais de 1 dia útil.
  const parado = leads.find((l) => l.etapa === "novo" && passouUmDiaUtil(new Date(l.criado_em), agora));
  if (!parado) {
    const l = leads.find((x) => x.etapa === "novo") ?? leads[0];
    const antigo = new Date(t0 - 3 * 24 * H).toISOString();
    Object.assign(l, { etapa: "novo", criado_em: antigo, etapa_alterada_em: antigo, tentativas: 0, primeira_tentativa_em: null, ultima_tentativa_em: null, compareceu_em: null, motivo_perda: null, motivo_perda_outro: null });
    banco.tentativas = banco.tentativas.filter((t) => t.lead_id !== l.id);
  }
  return banco;
}
