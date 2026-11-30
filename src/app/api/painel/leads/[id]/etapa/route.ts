import { z } from "zod";
import { repositorio } from "@/lib/dados";
import { rotaPainel } from "@/lib/rota";

const Corpo = z.object({
  etapa: z.enum(["novo", "em_contato", "agendado", "compareceu", "perdido"]),
  motivo: z.string().max(80).nullish(),
  motivo_outro: z.string().max(200).nullish(),
});
const ERROS: Record<string, string> = {
  missing_reason: "Escolha o motivo da perda",
  missing_other_reason: "Escreva o motivo",
  not_found: "Lead não encontrado",
};

export const POST = rotaPainel(async (m, req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const p = Corpo.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return Response.json({ erro: "Etapa inválida" }, { status: 400 });
  const r = await repositorio().moverEtapa((await ctx.params).id, p.data.etapa, m.id, p.data.motivo, p.data.motivo_outro);
  if (!r.ok) return Response.json({ erro: ERROS[r.error ?? ""] ?? "Não foi possível mover o lead" }, { status: 400 });
  return Response.json({ ok: true });
});
