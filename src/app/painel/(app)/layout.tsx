import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { membroAtual } from "@/lib/autenticacao";
import { COOKIE_BARRA } from "@/lib/barra";
import { BarraLateral } from "@/components/painel/barra-lateral";

export const metadata = { title: "Painel comercial | Analisa", robots: { index: false } };

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  const m = await membroAtual();
  if (!m) redirect("/painel/entrar");
  const expandida = (await cookies()).get(COOKIE_BARRA)?.value !== "0";
  return (
    <div className="flex min-h-dvh bg-fundo">
      <BarraLateral nome={m.nome} papel={m.papel} expandidaInicial={expandida} />
      {/* No celular o botão de menu fica solto no canto: o conteúdo desce para não ficar por baixo dele. */}
      <div className="min-w-0 flex-1 pt-14 lg:pt-0">{children}</div>
    </div>
  );
}
