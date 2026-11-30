import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { modoLocal } from "./modo";
import { admin } from "./supabase/admin";
import { clienteDeSessao } from "./supabase/sessao";

/**
 * Acesso ao painel. Produção: Supabase Auth do sb + linha ativa em membros_analisa (acessos
 * criados pela RCO, sem cadastro aberto). Modo local: dois usuários de desenvolvimento, com
 * sessão num cookie assinado; só existe quando SUPABASE_URL não está definido.
 */

export type Membro = { id: string; email: string; nome: string; papel: "rco" | "laboratorio" };
export class SemAcesso extends Error {}

export const COOKIE_LOCAL = "analisa_dev";
export const USUARIOS_LOCAIS = [
  { id: "00000000-0000-4000-8000-000000000001", email: "rco@analisa.local", senha: "rco", nome: "Equipe RCO", papel: "rco" as const },
  { id: "00000000-0000-4000-8000-000000000002", email: "laboratorio@analisa.local", senha: "laboratorio", nome: "Emilianna", papel: "laboratorio" as const },
];
const SEGREDO_LOCAL = process.env.ANALISA_DEV_SEGREDO || "analisa-modo-local";
const assinar = (v: string) => createHmac("sha256", SEGREDO_LOCAL).update(v).digest("base64url");

function lerCookieLocal(valor: string | undefined): Membro | null {
  if (!valor) return null;
  const [id, sig] = valor.split(".");
  const esperado = assinar(id ?? "");
  if (!sig || sig.length !== esperado.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(esperado))) return null;
  const u = USUARIOS_LOCAIS.find((x) => x.id === id);
  return u ? { id: u.id, email: u.email, nome: u.nome, papel: u.papel } : null;
}

export async function entrar(email: string, senha: string): Promise<{ ok: true } | { ok: false; erro: string }> {
  const falha = { ok: false as const, erro: "E-mail ou senha incorretos" };
  if (modoLocal()) {
    const u = USUARIOS_LOCAIS.find((x) => x.email === email.trim().toLowerCase() && x.senha === senha);
    if (!u) return falha;
    (await cookies()).set(COOKIE_LOCAL, `${u.id}.${assinar(u.id)}`, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
    return { ok: true };
  }
  const sb = await clienteDeSessao();
  const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: senha });
  if (error) return falha;
  // Logado no Auth, mas sem acesso a este painel: encerra a sessão.
  if (!(await membroAtual())) {
    await sb.auth.signOut();
    return { ok: false, erro: "Seu acesso a este painel não está ativo. Fale com a RCO." };
  }
  return { ok: true };
}

export async function sair() {
  if (modoLocal()) {
    (await cookies()).delete(COOKIE_LOCAL);
    return;
  }
  await (await clienteDeSessao()).auth.signOut();
}

export async function membroAtual(): Promise<Membro | null> {
  if (modoLocal()) return lerCookieLocal((await cookies()).get(COOKIE_LOCAL)?.value);
  const sb = await clienteDeSessao();
  const { data } = await sb.auth.getUser();
  const u = data.user;
  if (!u) return null;
  const { data: m } = await admin().from("membros_analisa").select("nome, papel, ativo").eq("user_id", u.id).maybeSingle();
  if (!m || !m.ativo) return null;
  return { id: u.id, email: u.email ?? "", nome: m.nome, papel: m.papel };
}

export async function exigirMembro(): Promise<Membro> {
  const m = await membroAtual();
  if (!m) throw new SemAcesso("Entre novamente");
  return m;
}
