import { mensagemDoAviso, type LeadParaAviso } from "./mensagem";

/**
 * Consome a fila de avisos: reserva pendentes no banco (skip locked), envia um a um e
 * registra o resultado. Falha nunca apaga o lead: fica 'erro' com reenvio e teto.
 */
export const TETO_TENTATIVAS = 8;

export type DependenciasFila = {
  reservar: (limite: number, teto: number) => Promise<LeadParaAviso[]>;
  numeroComercial: () => Promise<string | null>;
  enviar: (numero: string, texto: string) => Promise<void>;
  registrar: (leadId: string, sucesso: boolean, erro: string | null, teto: number, contar: boolean) => Promise<void>;
};

export async function processarFila(deps: DependenciasFila, limite = 10): Promise<{ enviados: number; falhas: number }> {
  const leads = await deps.reservar(limite, TETO_TENTATIVAS);
  if (!leads.length) return { enviados: 0, falhas: 0 };
  const numero = await deps.numeroComercial();
  let enviados = 0;
  let falhas = 0;
  for (const l of leads) {
    if (!numero) {
      // Número do comercial ainda não existe: espera sem gastar tentativa.
      await deps.registrar(l.id, false, "Número do comercial não configurado", TETO_TENTATIVAS, false);
      falhas++;
      continue;
    }
    try {
      await deps.enviar(numero, mensagemDoAviso(l));
      await deps.registrar(l.id, true, null, TETO_TENTATIVAS, true);
      enviados++;
    } catch (e) {
      await deps.registrar(l.id, false, (e as Error).message, TETO_TENTATIVAS, true);
      falhas++;
    }
  }
  return { enviados, falhas };
}
