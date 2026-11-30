import { redirect } from "next/navigation";
import { membroAtual } from "@/lib/autenticacao";
import { modoLocal } from "@/lib/modo";
import { Abas } from "@/components/painel/abas";

export const metadata = { title: "Painel comercial | Analisa", robots: { index: false } };

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  const m = await membroAtual();
  if (!m) redirect("/painel/entrar");
  return (
    <div className="flex min-h-dvh flex-col bg-fundo">
      {modoLocal() && (
        <p className="bg-azul-suave px-4 py-1.5 text-center text-xs font-semibold text-azul">
          Modo local: dados de exemplo, nenhum WhatsApp é enviado
        </p>
      )}
      <header className="sticky top-0 z-30 border-b border-linha bg-branco/95 backdrop-blur">
        <div className="flex h-16 items-center gap-4 px-4 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-cor.svg" alt="Analisa" className="h-9 w-auto" />
          <Abas />
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-bold text-tinta">{m.nome}</p>
              <p className="text-xs text-tinta-2">{m.papel === "rco" ? "RCO" : "Laboratório"}</p>
            </div>
            <form action="/api/painel/sair" method="post">
              <button className="botao botao-claro botao-pequeno">Sair</button>
            </form>
          </div>
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
