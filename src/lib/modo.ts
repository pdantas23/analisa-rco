/**
 * Modo local de desenvolvimento: ativo quando SUPABASE_URL não está definido E o processo não é
 * de produção. Dados de exemplo em arquivo (.local/), login de desenvolvimento e aviso de
 * WhatsApp só no log. Em produção nunca liga: sem SUPABASE_URL o painel e a captura falham
 * (variável ausente) em vez de expor o login de desenvolvimento e os dados de exemplo.
 */
export function modoLocal(): boolean {
  return !process.env.SUPABASE_URL && process.env.NODE_ENV !== "production";
}
