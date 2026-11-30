/** Período do dashboard em [início, fim), calculado no fuso de Teresina (UTC-3, sem horário de verão). */

export const PERIODOS = [
  { id: "hoje", rotulo: "Hoje" },
  { id: "7d", rotulo: "Últimos 7 dias" },
  { id: "30d", rotulo: "Últimos 30 dias" },
  { id: "mes", rotulo: "Este mês" },
  { id: "mes_passado", rotulo: "Mês passado" },
] as const;
export type Periodo = (typeof PERIODOS)[number]["id"];

const H = 3600_000;
const FUSO_MS = -3 * H;

/** Meia-noite local de uma data local (ano, mês 0-11, dia) como instante UTC. */
function meiaNoite(ano: number, mes: number, dia: number): Date {
  return new Date(Date.UTC(ano, mes, dia) - FUSO_MS);
}

export function intervaloDoPeriodo(p: Periodo, agora: Date = new Date()): { inicio: Date; fim: Date } {
  const local = new Date(agora.getTime() + FUSO_MS);
  const [a, m, d] = [local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()];
  const amanha = meiaNoite(a, m, d + 1);
  switch (p) {
    case "hoje":
      return { inicio: meiaNoite(a, m, d), fim: amanha };
    case "7d":
      return { inicio: meiaNoite(a, m, d - 6), fim: amanha };
    case "30d":
      return { inicio: meiaNoite(a, m, d - 29), fim: amanha };
    case "mes":
      return { inicio: meiaNoite(a, m, 1), fim: amanha };
    case "mes_passado":
      return { inicio: meiaNoite(a, m - 1, 1), fim: meiaNoite(a, m, 1) };
  }
}

export type Indicadores = {
  recebidos: number;
  contatados: number;
  compareceram: number;
  taxa_contato: number | null;
  taxa_conversao: number | null;
  tempo_primeiro_contato_s: number | null;
  por_etapa: Record<string, number>;
  por_origem: { origem: string | null; leads: number }[];
};

/** Nome amigável da origem (utm_source). Sem utm = "Direto ou sem campanha". */
export function rotuloOrigem(origem: string | null): string {
  if (!origem) return "Direto ou sem campanha";
  const o = origem.toLowerCase();
  if (["meta", "facebook", "fb", "instagram", "ig"].includes(o)) return "Meta (Facebook e Instagram)";
  if (["google", "googleads", "google_ads", "adwords"].includes(o)) return "Google";
  return origem;
}

/** Agrupa origens que caem no mesmo rótulo (ex.: "facebook" e "ig" viram Meta). */
export function origensAgrupadas(lista: Indicadores["por_origem"]): { rotulo: string; leads: number }[] {
  const m = new Map<string, number>();
  for (const o of lista) m.set(rotuloOrigem(o.origem), (m.get(rotuloOrigem(o.origem)) ?? 0) + o.leads);
  return [...m].map(([rotulo, leads]) => ({ rotulo, leads })).sort((x, y) => y.leads - x.leads);
}

export function porcentagem(v: number | null): string {
  return v == null ? "-" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}
