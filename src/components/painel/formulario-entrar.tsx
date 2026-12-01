"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

export function FormularioEntrar({ acao }: { acao: (estado: unknown, f: FormData) => Promise<string | undefined> }) {
  const [erro, enviar, pendente] = useActionState(acao, undefined);
  const [verSenha, setVerSenha] = useState(false);
  return (
    <form action={enviar} className="mt-7 flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">E-mail</span>
        <input name="email" type="email" autoComplete="username" required className="campo" />
      </label>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="senha" className="text-sm font-semibold">
          Senha
        </label>
        <div className="relative">
          <input id="senha" name="senha" type={verSenha ? "text" : "password"} autoComplete="current-password" required className="campo pr-12" />
          <button
            type="button"
            onClick={() => setVerSenha((v) => !v)}
            aria-label={verSenha ? "Esconder senha" : "Mostrar senha"}
            aria-pressed={verSenha}
            className="absolute inset-y-0 right-1 grid w-10 place-items-center rounded-marca-sm text-tinta-3 transition-colors hover:text-azul"
          >
            {verSenha ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      {erro && (
        <p role="alert" className="rounded-marca-sm bg-vermelho-suave px-3 py-2 text-sm font-medium text-vermelho">
          {erro}
        </p>
      )}
      <button className="botao mt-1 w-full" disabled={pendente}>
        {pendente && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
        {pendente ? "Entrando" : "Entrar"}
      </button>
    </form>
  );
}
