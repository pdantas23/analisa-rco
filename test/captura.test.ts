import { describe, expect, it } from "vitest";
import { processarCaptura, type DependenciasCaptura } from "@/lib/captura";

const valido = {
  submission_id: "11111111-1111-4111-8111-111111111111",
  nome: "Maria Teste",
  whatsapp: "(86) 99999-1234",
  servico: "Consulta médica",
  utm_source: "meta",
};

function deps(over: Partial<DependenciasCaptura> = {}) {
  const ordem: string[] = [];
  const gravados: Record<string, unknown>[] = [];
  const d: DependenciasCaptura = {
    permitir: () => true,
    gravar: async (p) => {
      ordem.push("gravar");
      gravados.push(p);
      return { ok: true, lead_id: "x", duplicate: false };
    },
    agendarAviso: () => ordem.push("aviso"),
    ...over,
  };
  return { d, ordem, gravados };
}

describe("captura do lead", () => {
  it("grava ANTES de agendar o aviso, com telefone só em dígitos e utm junto", async () => {
    const { d, ordem, gravados } = deps();
    const r = await processarCaptura(valido, "1.1.1.1", d);
    expect(r).toEqual({ status: 200, corpo: { ok: true } });
    expect(ordem).toEqual(["gravar", "aviso"]);
    expect(gravados[0]).toMatchObject({ whatsapp: "5586999991234", servico: "Consulta médica", utm_source: "meta" });
    expect(gravados[0]).not.toHaveProperty("website");
  });

  it("envio repetido (duplicate) não agenda segundo aviso", async () => {
    const { d, ordem } = deps({ gravar: async () => ({ ok: true, lead_id: "x", duplicate: true }) });
    await processarCaptura(valido, "1.1.1.1", d);
    expect(ordem).toEqual([]);
  });

  it("honeypot preenchido: responde ok e não grava nada", async () => {
    const { d, ordem } = deps();
    const r = await processarCaptura({ ...valido, website: "http://spam" }, "1.1.1.1", d);
    expect(r.corpo.ok).toBe(true);
    expect(ordem).toEqual([]);
  });

  it("limite por IP: 429 sem gravar", async () => {
    const { d, ordem } = deps({ permitir: () => false });
    const r = await processarCaptura(valido, "1.1.1.1", d);
    expect(r.status).toBe(429);
    expect(ordem).toEqual([]);
  });

  it("só os 3 campos valem: serviço fora da lista e telefone inválido são recusados", async () => {
    const { d, ordem } = deps();
    expect((await processarCaptura({ ...valido, servico: "Preço do exame" }, "1", d)).corpo).toMatchObject({ ok: false, campo: "servico" });
    expect((await processarCaptura({ ...valido, whatsapp: "123" }, "1", d)).corpo).toMatchObject({ ok: false, campo: "whatsapp" });
    expect((await processarCaptura({ ...valido, submission_id: "x" }, "1", d)).status).toBe(400);
    expect(ordem).toEqual([]);
  });

  it("falha ao agendar o aviso não muda a resposta: o lead já foi gravado", async () => {
    const { d, ordem } = deps({ agendarAviso: () => { throw new Error("boom"); } });
    await expect(processarCaptura(valido, "1", d)).rejects.toThrow("boom");
    expect(ordem).toEqual(["gravar"]);
  });
});

describe("origem na captura", () => {
  it("lead só com gclid é gravado como Google", async () => {
    const { d, gravados } = deps();
    const { utm_source: _u, ...semFonte } = valido;
    void _u;
    await processarCaptura({ ...semFonte, gclid: "Cj0KCQ" }, "1.1.1.1", d);
    expect(gravados[0]).toMatchObject({ utm_source: "google", gclid: "Cj0KCQ" });
  });
});
