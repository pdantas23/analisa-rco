import { redirect } from "next/navigation";
import { entrar, membroAtual, USUARIOS_LOCAIS } from "@/lib/autenticacao";
import { modoLocal } from "@/lib/modo";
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
  const local = modoLocal();
  return (
    <main className="grid min-h-dvh place-items-center bg-fundo px-4 py-10">
      <div className="w-full max-w-[400px]">
        <div className="cartao relative overflow-hidden px-6 pb-7 pt-8 sm:px-8">
          <Sinal className="absolute -right-3 -top-3 size-16 text-verde/15" />
          <div className="flex flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/logo-cor.svg" alt="Analisa, laboratório e clínica" className="h-14 w-auto" />
            <h1 className="mt-6 text-xl font-extrabold text-marinho">Painel comercial</h1>
            <p className="mt-1 text-sm text-tinta-2">Acompanhe os contatos que chegam pelo site.</p>
          </div>
          <FormularioEntrar acao={acaoEntrar} />
        </div>
        {local && (
          <div className="mt-4 rounded-marca-md border border-dashed border-azul/40 bg-azul-suave px-4 py-3 text-sm text-tinta-2">
            <p className="font-bold text-azul">Modo local de desenvolvimento</p>
            <ul className="mt-1 space-y-0.5">
              {USUARIOS_LOCAIS.map((u) => (
                <li key={u.email} className="num">
                  {u.email} · senha <b>{u.senha}</b> ({u.papel === "rco" ? "RCO" : "laboratório"})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
