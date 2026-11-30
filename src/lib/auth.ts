import "server-only";
import { admin } from "./supabase/admin";
import { clienteDeSessao } from "./supabase/sessao";

export type Membro = { id: string; email: string; nome: string; papel: "rco" | "laboratorio" };

export class SemAcesso extends Error {}

/** Usuário logado E ativo em membros_analisa; senão null. Sem cadastro aberto: o acesso vem da RCO. */
export async function membroAtual(): Promise<Membro | null> {
  const sb = await clienteDeSessao();
  const { data } = await sb.auth.getUser();
  const u = data.user;
  if (!u) return null;
  const { data: m } = await admin()
    .from("membros_analisa")
    .select("nome, papel, ativo")
    .eq("user_id", u.id)
    .maybeSingle();
  if (!m || !m.ativo) return null;
  return { id: u.id, email: u.email ?? "", nome: m.nome, papel: m.papel };
}

export async function exigirMembro(): Promise<Membro> {
  const m = await membroAtual();
  if (!m) throw new SemAcesso("Entre novamente");
  return m;
}
