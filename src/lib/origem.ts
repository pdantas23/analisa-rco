/**
 * Origem do lead (marcações do link do anúncio).
 *
 * 1) Guardada na visita: quem chega por um link com utm/gclid/fbclid e só envia o formulário
 *    depois (outra aba, voltou mais tarde pelo navegador) não perde a origem. Vale a última
 *    visita COM marcação (último clique), por até 30 dias.
 * 2) Deduzida no servidor: link só com gclid (marcação automática do Google Ads) conta como
 *    Google; só com fbclid (automática da Meta) conta como Meta.
 */

export const PARAMETROS_ORIGEM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"] as const;
export type Origem = Partial<Record<(typeof PARAMETROS_ORIGEM)[number], string>>;

const CHAVE = "analisa_origem";
const VALIDADE_MS = 30 * 24 * 3600_000;

type Armazenamento = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function origemDaUrl(busca: string): Origem {
  const q = new URLSearchParams(busca);
  const o: Origem = {};
  for (const p of PARAMETROS_ORIGEM) {
    const v = q.get(p)?.trim();
    if (v) o[p] = v.slice(0, 300);
  }
  return o;
}

/** Na chegada à página: se o link tem marcação, ela substitui a guardada. */
export function guardarOrigem(busca: string, armazenamento: Armazenamento, agora = Date.now()): void {
  const o = origemDaUrl(busca);
  if (!Object.keys(o).length) return;
  try {
    armazenamento.setItem(CHAVE, JSON.stringify({ em: agora, origem: o }));
  } catch {
    // navegador sem armazenamento (aba anônima bloqueada etc.): segue só com o link atual
  }
}

/** No envio: a marcação do link atual vale mais; sem ela, a guardada (se não venceu). */
export function origemParaEnvio(busca: string, armazenamento: Armazenamento, agora = Date.now()): Origem {
  const atual = origemDaUrl(busca);
  if (Object.keys(atual).length) return atual;
  try {
    const salvo = JSON.parse(armazenamento.getItem(CHAVE) ?? "null") as { em?: number; origem?: Origem } | null;
    if (!salvo?.origem || typeof salvo.em !== "number") return {};
    if (agora - salvo.em > VALIDADE_MS) {
      armazenamento.removeItem(CHAVE);
      return {};
    }
    return origemDaUrl(new URLSearchParams(salvo.origem as Record<string, string>).toString());
  } catch {
    return {};
  }
}

/** Servidor: sem utm_source, a marcação automática do anúncio diz de onde veio. */
export function deduzirFonte<T extends { utm_source?: string; gclid?: string; fbclid?: string }>(d: T): T {
  if (d.utm_source) return d;
  if (d.gclid) return { ...d, utm_source: "google" };
  if (d.fbclid) return { ...d, utm_source: "meta" };
  return d;
}
