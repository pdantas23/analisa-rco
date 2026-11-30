/**
 * Limite de requisições por chave (IP) em janela deslizante, em memória.
 * O site roda num container só no EasyPanel; o banco ainda tem o próprio freio por telefone.
 */
export function criarLimitador(maximo: number, janelaMs: number) {
  const marcas = new Map<string, number[]>();
  return function permitir(chave: string, agora = Date.now()): boolean {
    const lista = (marcas.get(chave) ?? []).filter((t) => agora - t < janelaMs);
    if (lista.length >= maximo) {
      marcas.set(chave, lista);
      return false;
    }
    lista.push(agora);
    marcas.set(chave, lista);
    if (marcas.size > 10_000) for (const k of [...marcas.keys()].slice(0, 5_000)) marcas.delete(k);
    return true;
  };
}
