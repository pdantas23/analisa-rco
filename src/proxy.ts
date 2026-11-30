import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Protege /painel: sem sessão, vai para /painel/entrar. Em produção também renova o token do
 * Supabase Auth (cookies). A checagem de acesso (membros_analisa ativo) é feita no layout do painel.
 */
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/painel/entrar")) return NextResponse.next();
  const paraEntrar = () => NextResponse.redirect(new URL("/painel/entrar", req.url));

  if (!process.env.SUPABASE_URL) return req.cookies.get("analisa_dev") ? NextResponse.next() : paraEntrar();

  let res = NextResponse.next({ request: req });
  const sb = createServerClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY ?? "", {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (lista) => {
        for (const { name, value } of lista) req.cookies.set(name, value);
        res = NextResponse.next({ request: req });
        for (const { name, value, options } of lista) res.cookies.set(name, value, options);
      },
    },
  });
  const { data } = await sb.auth.getUser();
  return data.user ? res : paraEntrar();
}

export const config = { matcher: ["/painel/:path*"] };
