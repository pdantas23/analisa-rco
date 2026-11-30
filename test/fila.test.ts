import { describe, expect, it } from "vitest";
import { processarFila, TETO_TENTATIVAS, type DependenciasFila } from "@/lib/aviso/fila";
import { mensagemDoAviso } from "@/lib/aviso/mensagem";

const lead = (id: string) => ({ id, nome: "Maria", whatsapp: "5586999991234", servico: "Consulta médica", criado_em: "2026-11-30T18:20:00Z", aviso_tentativas: 0 });

function deps(over: Partial<DependenciasFila> = {}) {
  const registros: { id: string; sucesso: boolean; erro: string | null; contar: boolean }[] = [];
  const enviados: { numero: string; texto: string }[] = [];
  const d: DependenciasFila = {
    reservar: async () => [lead("a"), lead("b")],
    numeroComercial: async () => "5586988887777",
    enviar: async (numero, texto) => void enviados.push({ numero, texto }),
    registrar: async (id, sucesso, erro, _teto, contar) => void registros.push({ id, sucesso, erro, contar }),
    ...over,
  };
  return { d, registros, enviados };
}

describe("fila do aviso no WhatsApp", () => {
  it("envia cada lead reservado para o número do comercial e registra sucesso", async () => {
    const { d, registros, enviados } = deps();
    expect(await processarFila(d)).toEqual({ enviados: 2, falhas: 0 });
    expect(enviados.map((e) => e.numero)).toEqual(["5586988887777", "5586988887777"]);
    expect(registros.every((r) => r.sucesso)).toBe(true);
  });

  it("falha de envio fica registrada com o erro e conta tentativa; o próximo lead segue", async () => {
    let n = 0;
    const { d, registros } = deps({ enviar: async () => { if (n++ === 0) throw new Error("Evolution HTTP 500"); } });
    expect(await processarFila(d)).toEqual({ enviados: 1, falhas: 1 });
    expect(registros[0]).toEqual({ id: "a", sucesso: false, erro: "Evolution HTTP 500", contar: true });
    expect(registros[1]).toMatchObject({ id: "b", sucesso: true });
  });

  it("sem número do comercial: não envia e não gasta tentativa", async () => {
    const { d, registros, enviados } = deps({ numeroComercial: async () => null });
    await processarFila(d);
    expect(enviados).toEqual([]);
    expect(registros.every((r) => !r.sucesso && !r.contar)).toBe(true);
  });

  it("fila vazia não consulta número nem envia", async () => {
    let consultou = false;
    const { d } = deps({ reservar: async () => [], numeroComercial: async () => { consultou = true; return "x"; } });
    expect(await processarFila(d)).toEqual({ enviados: 0, falhas: 0 });
    expect(consultou).toBe(false);
  });

  it("reserva respeita o teto de tentativas", async () => {
    let tetoUsado = 0;
    const { d } = deps({ reservar: async (_l, teto) => { tetoUsado = teto; return []; } });
    await processarFila(d);
    expect(tetoUsado).toBe(TETO_TENTATIVAS);
  });

  it("mensagem tem nome, WhatsApp, serviço e data e hora de Teresina", () => {
    const m = mensagemDoAviso(lead("a"));
    expect(m).toContain("Nome: Maria");
    expect(m).toContain("WhatsApp: (86) 99999-1234");
    expect(m).toContain("Interesse: Consulta médica");
    expect(m).toContain("Recebido em: 30/11/2026 às 15:20");
    expect(m).not.toMatch(/—/); // sem travessão
  });
});
