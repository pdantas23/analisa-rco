/**
 * Inicia o reenvio periódico dos avisos de lead quando o servidor sobe.
 * Só no runtime Node. No modo local (sem SUPABASE_URL) roda contra os dados de exemplo
 * e o envio só aparece no log. AVISO_AGENDADOR=desligado desliga (ex.: segunda réplica).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.AVISO_AGENDADOR === "desligado") return;
  const { iniciarAgendador } = await import("./lib/aviso/agendador");
  iniciarAgendador();
}
