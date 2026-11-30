import { z } from "zod";
import { repositorio } from "@/lib/dados";
import { rotaPainel } from "@/lib/rota";

const Corpo = z.object({ nota: z.string().max(200).nullish() });

export const POST = rotaPainel(async (m, req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const p = Corpo.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return Response.json({ erro: "Nota muito longa" }, { status: 400 });
  const r = await repositorio().registrarTentativa((await ctx.params).id, m.id, p.data.nota);
  if (!r.ok) return Response.json({ erro: "Lead não encontrado" }, { status: 404 });
  return Response.json({ ok: true, tentativas: r.tentativas });
});
