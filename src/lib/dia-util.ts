/**
 * "Parado em Novo há mais de 1 dia útil": o prazo é a mesma hora do próximo dia útil
 * (sábado e domingo não contam; feriado não é considerado). Datas no fuso de Teresina.
 */
const FUSO_MS = -3 * 3600_000; // America/Fortaleza, sem horário de verão

function diaDaSemanaLocal(ms: number): number {
  return new Date(ms + FUSO_MS).getUTCDay(); // 0 = domingo
}

export function prazoUmDiaUtil(desde: Date): Date {
  let ms = desde.getTime() + 86_400_000;
  while ([0, 6].includes(diaDaSemanaLocal(ms))) ms += 86_400_000;
  return new Date(ms);
}

export function passouUmDiaUtil(desde: Date, agora: Date = new Date()): boolean {
  return agora.getTime() > prazoUmDiaUtil(desde).getTime();
}
