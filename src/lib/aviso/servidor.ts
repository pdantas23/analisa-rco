import "server-only";
import { admin } from "../supabase/admin";
import { processarFila, type DependenciasFila } from "./fila";
import { enviarTextoEvolution } from "./evolution";
import type { LeadParaAviso } from "./mensagem";

/** Dependências reais da fila: banco sb (service role) e Evolution. */
export const dependenciasReais: DependenciasFila = {
  async reservar(limite, teto) {
    const { data, error } = await admin().rpc("reservar_avisos_analisa", { p_limite: limite, p_teto: teto });
    if (error) throw new Error(error.message);
    return (data ?? []) as LeadParaAviso[];
  },
  async numeroComercial() {
    const { data } = await admin().from("config_analisa").select("valor").eq("chave", "numero_comercial").maybeSingle();
    const v = (data?.valor ?? "").replace(/\D/g, "");
    return v.length >= 12 ? v : null;
  },
  enviar: enviarTextoEvolution,
  async registrar(leadId, sucesso, erro, teto, contar) {
    const { error } = await admin().rpc("registrar_aviso_analisa", {
      p_lead: leadId,
      p_sucesso: sucesso,
      p_erro: erro,
      p_teto: teto,
      p_contar: contar,
    });
    if (error) throw new Error(error.message);
  },
};

/** Uma rodada da fila, protegida contra execução simultânea no mesmo processo. */
const estado = globalThis as unknown as { __filaAvisoRodando?: boolean };
export async function rodarFila(): Promise<void> {
  if (estado.__filaAvisoRodando) return;
  estado.__filaAvisoRodando = true;
  try {
    const r = await processarFila(dependenciasReais);
    if (r.falhas) console.warn(`[aviso] ${r.enviados} enviados, ${r.falhas} com falha (ficam na fila para reenvio)`);
  } catch (e) {
    console.error("[aviso] rodada falhou:", (e as Error).message);
  } finally {
    estado.__filaAvisoRodando = false;
  }
}
