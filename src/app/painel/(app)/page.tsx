import { membroAtual } from "@/lib/autenticacao";
import { Pipeline } from "@/components/painel/pipeline";

export default async function PaginaLeads() {
  const m = await membroAtual();
  return <Pipeline papel={m?.papel ?? "laboratorio"} />;
}
