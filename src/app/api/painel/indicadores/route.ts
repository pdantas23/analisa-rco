import { repositorio } from "@/lib/dados";
import { intervaloDoPeriodo, PERIODOS, type Periodo } from "@/lib/indicadores";
import { rotaPainel } from "@/lib/rota";

export const GET = rotaPainel(async (_m, req: Request) => {
  const q = new URL(req.url).searchParams.get("periodo");
  const periodo: Periodo = PERIODOS.some((p) => p.id === q) ? (q as Periodo) : "30d";
  const { inicio, fim } = intervaloDoPeriodo(periodo);
  return Response.json({ periodo, inicio, fim, indicadores: await repositorio().indicadores(inicio, fim) });
});
