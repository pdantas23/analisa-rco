import { formatarWhatsapp } from "../telefone";
import { dataHora } from "../tempo";

export type LeadParaAviso = { id: string; nome: string; whatsapp: string; servico: string; criado_em: string; aviso_tentativas: number };

/** Texto do aviso que chega no WhatsApp do comercial do laboratório. */
export function mensagemDoAviso(l: LeadParaAviso): string {
  return [
    "Novo contato pelo site",
    "",
    `Nome: ${l.nome}`,
    `WhatsApp: ${formatarWhatsapp(l.whatsapp)}`,
    `Interesse: ${l.servico}`,
    `Recebido em: ${dataHora(new Date(l.criado_em))}`,
    "",
    `Responder: https://wa.me/${l.whatsapp}`,
  ].join("\n");
}
