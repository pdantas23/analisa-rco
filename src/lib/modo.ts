/**
 * Modo local de desenvolvimento: ativo quando SUPABASE_URL não está definido.
 * Dados de exemplo em arquivo (.local/), login de desenvolvimento e aviso de WhatsApp só no log.
 * Em produção (EasyPanel) SUPABASE_URL existe e tudo vai para o sb.
 */
export function modoLocal(): boolean {
  return !process.env.SUPABASE_URL;
}
