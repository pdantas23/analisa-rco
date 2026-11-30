import { after } from "next/server";
import { processarCaptura } from "@/lib/captura";
import { criarLimitador } from "@/lib/limite";
import { repositorio } from "@/lib/dados";
import { rodarFila } from "@/lib/aviso/servidor";

/** Captura do formulário: grava no banco, responde e só depois tenta o aviso no WhatsApp. */
const permitir = criarLimitador(6, 10 * 60_000);

function ipDe(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "desconhecido";
}

export async function POST(req: Request) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return Response.json({ ok: false, erro: "Não foi possível enviar agora. Tente de novo." }, { status: 400 });
  }
  try {
    const r = await processarCaptura(corpo, ipDe(req), {
      permitir,
      gravar: (p) => repositorio().capturarLead(p),
      agendarAviso: () => after(rodarFila),
    });
    return Response.json(r.corpo, { status: r.status });
  } catch (e) {
    console.error("[captura]", (e as Error).message);
    return Response.json({ ok: false, erro: "Não foi possível enviar agora. Tente de novo em instantes." }, { status: 500 });
  }
}
