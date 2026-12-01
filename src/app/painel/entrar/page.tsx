import Link from "next/link";
import { redirect } from "next/navigation";
import { entrar, membroAtual } from "@/lib/autenticacao";
import { Sinal } from "@/components/marca";
import { FormularioEntrar } from "@/components/painel/formulario-entrar";

export const metadata = { title: "Painel comercial | Analisa", robots: { index: false } };

async function acaoEntrar(_: unknown, f: FormData) {
  "use server";
  const r = await entrar(String(f.get("email") ?? ""), String(f.get("senha") ?? ""));
  if (r.ok) redirect("/painel");
  return r.erro;
}

export default async function Entrar() {
  if (await membroAtual()) redirect("/painel");
  return (
    <main className="grid min-h-dvh place-items-center bg-fundo px-4 py-10">
      <div className="w-full max-w-[400px]">
        <div className="cartao relative overflow-hidden px-6 pb-7 pt-8 sm:px-8">
          <Sinal className="absolute -right-3 -top-3 size-16 text-verde/15" />
          <div className="flex flex-col items-center text-center">
            <Link href="/" aria-label="Voltar para a página inicial da Analisa" className="rounded-marca-sm transition-opacity hover:opacity-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/marca/logo-cor.svg" alt="Analisa, laboratório e clínica" className="h-14 w-auto" />
            </Link>
            <h1 className="mt-6 text-xl font-extrabold text-marinho">Painel comercial</h1>
            <p className="mt-1 text-sm text-tinta-2">Acompanhe os contatos que chegam pelo site.</p>
          </div>
          <FormularioEntrar acao={acaoEntrar} />
        </div>
      </div>
    </main>
  );
}
