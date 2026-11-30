import { sair } from "@/lib/autenticacao";

export async function POST(req: Request) {
  await sair();
  return Response.redirect(new URL("/painel/entrar", req.url), 303);
}
