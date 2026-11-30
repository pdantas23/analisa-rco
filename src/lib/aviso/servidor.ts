import "server-only";
import { repositorio } from "../dados";
import { modoLocal } from "../modo";
import { enviarTextoEvolution } from "./evolution";
import { processarFila, type DependenciasFila } from "./fila";

/** Dependências reais da fila. No modo local o "envio" só aparece no log do servidor. */
function dependencias(): DependenciasFila {
  const repo = repositorio();
  return {
    reservar: (limite, teto) => repo.reservarAvisos(limite, teto),
    numeroComercial: () => repo.numeroComercial(),
    enviar: modoLocal()
      ? async (numero, texto) => console.log(`[aviso] MODO LOCAL, nada enviado. Para ${numero}:\n${texto}`)
      : enviarTextoEvolution,
    registrar: (id, sucesso, erro, teto, contar) => repo.registrarAviso(id, sucesso, erro, teto, contar),
  };
}

/** Uma rodada da fila, protegida contra execução simultânea no mesmo processo. */
const estado = globalThis as unknown as { __filaAvisoRodando?: boolean };
export async function rodarFila(): Promise<void> {
  if (estado.__filaAvisoRodando) return;
  estado.__filaAvisoRodando = true;
  try {
    const r = await processarFila(dependencias());
    if (r.falhas) console.warn(`[aviso] ${r.enviados} enviados, ${r.falhas} com falha (ficam na fila para reenvio)`);
  } catch (e) {
    console.error("[aviso] rodada falhou:", (e as Error).message);
  } finally {
    estado.__filaAvisoRodando = false;
  }
}
