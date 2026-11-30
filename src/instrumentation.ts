/**
 * Inicia o reenvio periódico dos avisos de lead quando o servidor sobe.
 * Só no runtime Node e só com o banco configurado (sem variáveis, nada roda).
 * AVISO_AGENDADOR=desligado desliga (ex.: segunda réplica).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  if (process.env.AVISO_AGENDADOR === "desligado") return;
  const { iniciarAgendador } = await import("./lib/aviso/agendador");
  iniciarAgendador();
}
