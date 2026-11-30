import "server-only";
import { modoLocal } from "../modo";
import { repositorioLocal } from "./local";
import { repositorioSb } from "./sb";
import type { Repositorio } from "./tipos";

/** Repositório ativo: sb em produção, arquivo local em desenvolvimento sem SUPABASE_URL. */
export function repositorio(): Repositorio {
  return modoLocal() ? repositorioLocal() : repositorioSb;
}
export type { LeadPainel, Repositorio } from "./tipos";
