import { repositorio } from "@/lib/dados";
import { rotaPainel } from "@/lib/rota";

/** Leads do pipeline. A situação do aviso (falha de envio) só vai para o papel rco. */
export const GET = rotaPainel(async (m) => {
  const leads = await repositorio().listarLeads();
  const visiveis = m.papel === "rco" ? leads : leads.map((l) => ({ ...l, aviso_status: "enviado" as const, aviso_ultimo_erro: null }));
  return Response.json({ leads: visiveis, agora: new Date().toISOString() });
});
