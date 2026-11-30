import "server-only";

/** Variáveis do servidor. Nenhuma delas vai para o navegador. */
function obrigatoria(nome: string): string {
  const v = process.env[nome];
  if (!v) throw new Error(`Variável de ambiente ausente: ${nome}`);
  return v;
}

export const env = {
  get supabaseUrl() {
    return obrigatoria("SUPABASE_URL");
  },
  get supabaseAnonKey() {
    return obrigatoria("SUPABASE_ANON_KEY");
  },
  get supabaseServiceKey() {
    return obrigatoria("SUPABASE_SERVICE_ROLE_KEY");
  },
  /** Evolution v2 da RCO: só a chave DA INSTÂNCIA, nunca a chave global. */
  get evolution() {
    const url = (process.env.EVOLUTION_URL ?? "").replace(/\/+$/, "");
    const apiKey = process.env.EVOLUTION_API_KEY ?? "";
    const instancia = process.env.EVOLUTION_INSTANCIA ?? "";
    return { url, apiKey, instancia, configurada: !!(url && apiKey && instancia) };
  },
};
