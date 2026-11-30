import "server-only";
import { exigirMembro, SemAcesso, type Membro } from "./autenticacao";

/** Rotas do painel: exige acesso ativo; erros viram JSON com mensagem simples. */
export function rotaPainel<A extends unknown[]>(f: (m: Membro, ...a: A) => Promise<Response>) {
  return async (...a: A): Promise<Response> => {
    try {
      return await f(await exigirMembro(), ...a);
    } catch (e) {
      if (e instanceof SemAcesso) return Response.json({ erro: "Sua sessão terminou. Entre novamente." }, { status: 401 });
      console.error("[painel]", (e as Error).message);
      return Response.json({ erro: "Algo deu errado. Tente de novo em instantes." }, { status: 500 });
    }
  };
}
