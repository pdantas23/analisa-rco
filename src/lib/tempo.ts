const FUSO = "America/Fortaleza";

/** "agora", "há 5 min", "há 3 h", "há 2 dias" */
export function haQuantoTempo(iso: string, agora: Date = new Date()): string {
  const s = Math.max(0, (agora.getTime() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "agora";
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86_400) return `há ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86_400);
  return d === 1 ? "há 1 dia" : `há ${d} dias`;
}

/** 30/11/2026 às 15:20 (Teresina) */
export function dataHora(d: Date): string {
  const data = d.toLocaleDateString("pt-BR", { timeZone: FUSO });
  const hora = d.toLocaleTimeString("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" });
  return `${data} às ${hora}`;
}

/** Duração legível: "45 min", "2 h 10 min", "3 dias" */
export function duracao(segundos: number | null): string {
  if (segundos == null) return "-";
  if (segundos < 60) return "menos de 1 min";
  const min = Math.round(segundos / 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 48) return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
  return `${Math.round(h / 24)} dias`;
}
