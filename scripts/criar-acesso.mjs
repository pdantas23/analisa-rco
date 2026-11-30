// Cria o acesso de uma pessoa ao painel (feito pela RCO; não existe cadastro aberto).
// Uso: node --env-file=.env.local scripts/criar-acesso.mjs email@exemplo.com "Nome" laboratorio|rco
// Gera uma senha provisória e mostra UMA vez no terminal: entregue à pessoa por canal privado.
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

const [email, nome, papel] = process.argv.slice(2);
if (!email || !nome || !["rco", "laboratorio"].includes(papel)) {
  console.error('Uso: node --env-file=.env.local scripts/criar-acesso.mjs email "Nome" laboratorio|rco');
  process.exit(1);
}
const url = process.env.SUPABASE_URL;
const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !chave) {
  console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (ex.: no .env.local).");
  process.exit(1);
}
const sb = createClient(url, chave, { auth: { persistSession: false } });
const senha = randomBytes(9).toString("base64url");
const { data, error } = await sb.auth.admin.createUser({ email, password: senha, email_confirm: true });
if (error) {
  console.error("Não foi possível criar o usuário:", error.message);
  process.exit(1);
}
const { error: e2 } = await sb.from("membros_analisa").insert({ user_id: data.user.id, nome, papel });
if (e2) {
  console.error("Usuário criado, mas falhou ao liberar o painel:", e2.message);
  process.exit(1);
}
console.log(`Acesso criado para ${nome} (${papel}).\nE-mail: ${email}\nSenha provisória: ${senha}`);
