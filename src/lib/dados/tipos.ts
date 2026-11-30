import type { Etapa } from "../conteudo";
import type { Indicadores } from "../indicadores";
import type { LeadParaAviso } from "../aviso/mensagem";

/** Lead como o painel enxerga. Campos do aviso só são enviados ao navegador para o papel rco. */
export type LeadPainel = {
  id: string;
  nome: string;
  whatsapp: string;
  servico: string;
  etapa: Etapa;
  criado_em: string;
  etapa_alterada_em: string;
  tentativas: number;
  ultima_tentativa_em: string | null;
  motivo_perda: string | null;
  motivo_perda_outro: string | null;
  utm_source: string | null;
  aviso_status: "pendente" | "enviado" | "erro";
  aviso_ultimo_erro: string | null;
};

export type ResultadoCaptura = { ok: boolean; lead_id?: string; duplicate?: boolean; error?: string; field?: string };
export type ResultadoAcao = { ok: boolean; error?: string; tentativas?: number };

/** Mesma interface no modo sb e no modo local: as telas não sabem qual está ativo. */
export interface Repositorio {
  capturarLead(payload: Record<string, unknown>): Promise<ResultadoCaptura>;
  reservarAvisos(limite: number, teto: number): Promise<LeadParaAviso[]>;
  registrarAviso(leadId: string, sucesso: boolean, erro: string | null, teto: number, contar: boolean): Promise<void>;
  numeroComercial(): Promise<string | null>;
  listarLeads(): Promise<LeadPainel[]>;
  moverEtapa(leadId: string, etapa: string, usuarioId: string | null, motivo?: string | null, motivoOutro?: string | null): Promise<ResultadoAcao>;
  registrarTentativa(leadId: string, usuarioId: string | null, nota?: string | null): Promise<ResultadoAcao>;
  indicadores(inicio: Date, fim: Date): Promise<Indicadores>;
}
