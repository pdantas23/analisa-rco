import "server-only";
import { rodarFila } from "./servidor";

/** Reenvio periódico dos avisos pendentes (um intervalo por processo, mesmo com recarga em dev). */
const estado = globalThis as unknown as { __agendadorAviso?: ReturnType<typeof setInterval> };

export function iniciarAgendador(intervaloMs = 60_000) {
  if (estado.__agendadorAviso) return;
  estado.__agendadorAviso = setInterval(() => void rodarFila(), intervaloMs);
  estado.__agendadorAviso.unref?.();
  console.log(`[aviso] reenvio de avisos ativo a cada ${Math.round(intervaloMs / 1000)} s`);
}
