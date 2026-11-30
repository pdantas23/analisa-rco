import "server-only";
import { env } from "../env";

/** Envio de texto pela Evolution v2 da RCO, com a chave da instância de avisos. */
export async function enviarTextoEvolution(numero: string, texto: string): Promise<void> {
  const e = env.evolution;
  if (!e.configurada) throw new Error("Evolution não configurada (EVOLUTION_URL, EVOLUTION_API_KEY, EVOLUTION_INSTANCIA)");
  let r: Response;
  try {
    r = await fetch(`${e.url}/message/sendText/${encodeURIComponent(e.instancia)}`, {
      method: "POST",
      headers: { apikey: e.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ number: numero, text: texto }),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch (err) {
    throw new Error(`Evolution não respondeu: ${(err as Error).message}`);
  }
  if (!r.ok) {
    const corpo = await r.text().catch(() => "");
    throw new Error(`Evolution HTTP ${r.status}: ${corpo.slice(0, 200)}`);
  }
}
