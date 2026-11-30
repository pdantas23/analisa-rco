"use client";

import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";

export function FormularioEntrar({ acao }: { acao: (estado: unknown, f: FormData) => Promise<string | undefined> }) {
  const [erro, enviar, pendente] = useActionState(acao, undefined);
  return (
    <form action={enviar} className="mt-7 flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">E-mail</span>
        <input name="email" type="email" autoComplete="username" required className="campo" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Senha</span>
        <input name="senha" type="password" autoComplete="current-password" required className="campo" />
      </label>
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
