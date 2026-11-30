import "server-only";
import { admin } from "../supabase/admin";
import type { LeadParaAviso } from "../aviso/mensagem";
import type { Indicadores } from "../indicadores";
import type { LeadPainel, Repositorio } from "./tipos";

/** Repositório real: Supabase sb da vps-apps, funções *_analisa chamadas com a service role. */
async function rpc<T>(nome: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await admin().rpc(nome, args);
  if (error) throw new Error(`${nome}: ${error.message}`);
  return data as T;
}

const CAMPOS =
  "id, nome, whatsapp, servico, etapa, criado_em, etapa_alterada_em, tentativas, ultima_tentativa_em, motivo_perda, motivo_perda_outro, utm_source, aviso_status, aviso_ultimo_erro";

export const repositorioSb: Repositorio = {
  capturarLead: (payload) => rpc("capturar_lead_analisa", { payload }),
  reservarAvisos: (limite, teto) => rpc<LeadParaAviso[]>("reservar_avisos_analisa", { p_limite: limite, p_teto: teto }).then((d) => d ?? []),
  async registrarAviso(leadId, sucesso, erro, teto, contar) {
    await rpc("registrar_aviso_analisa", { p_lead: leadId, p_sucesso: sucesso, p_erro: erro, p_teto: teto, p_contar: contar });
  },
  async numeroComercial() {
    const { data } = await admin().from("config_analisa").select("valor").eq("chave", "numero_comercial").maybeSingle();
    const v = (data?.valor ?? "").replace(/\D/g, "");
    return v.length >= 12 ? v : null;
  },
  async listarLeads() {
    const { data, error } = await admin().from("leads_analisa").select(CAMPOS).order("criado_em", { ascending: false }).limit(2000);
    if (error) throw new Error(error.message);
    return (data ?? []) as LeadPainel[];
  },
  moverEtapa: (leadId, etapa, usuarioId, motivo, motivoOutro) =>
    rpc("mover_etapa_analisa", { p_lead: leadId, p_etapa: etapa, p_usuario: usuarioId, p_motivo: motivo ?? null, p_motivo_outro: motivoOutro ?? null }),
  registrarTentativa: (leadId, usuarioId, nota) => rpc("registrar_tentativa_analisa", { p_lead: leadId, p_usuario: usuarioId, p_nota: nota ?? null }),
  indicadores: (inicio, fim) => rpc<Indicadores>("indicadores_analisa", { p_inicio: inicio.toISOString(), p_fim: fim.toISOString() }),
};
