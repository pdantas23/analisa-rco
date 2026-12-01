import { describe, expect, it } from "vitest";
import { deduzirFonte, guardarOrigem, origemParaEnvio } from "@/lib/origem";

function memoria() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
}
const DIA = 24 * 3600_000;

describe("origem guardada na visita", () => {
  it("envio sem marcação no link usa a origem guardada na chegada", () => {
    const a = memoria();
    guardarOrigem("?utm_source=meta&utm_campaign=consultas&fbclid=abc", a, 0);
    expect(origemParaEnvio("", a, 2 * DIA)).toEqual({ utm_source: "meta", utm_campaign: "consultas", fbclid: "abc" });
  });

  it("marcação no link atual vale mais que a guardada", () => {
    const a = memoria();
    guardarOrigem("?utm_source=meta", a, 0);
    expect(origemParaEnvio("?utm_source=google&gclid=g1", a, DIA)).toEqual({ utm_source: "google", gclid: "g1" });
  });

  it("visita sem marcação não apaga a origem guardada (último clique de anúncio vale)", () => {
    const a = memoria();
    guardarOrigem("?utm_source=google", a, 0);
    guardarOrigem("", a, DIA);
    expect(origemParaEnvio("", a, DIA)).toEqual({ utm_source: "google" });
  });

  it("origem com mais de 30 dias vence e é apagada", () => {
    const a = memoria();
    guardarOrigem("?utm_source=meta", a, 0);
    expect(origemParaEnvio("", a, 31 * DIA)).toEqual({});
    expect(a.m.size).toBe(0);
  });

  it("armazenamento quebrado não derruba o envio", () => {
    const quebrado = { getItem: () => "{lixo", setItem: () => { throw new Error("cheio"); }, removeItem: () => {} };
    expect(() => guardarOrigem("?utm_source=meta", quebrado)).not.toThrow();
    expect(origemParaEnvio("", quebrado)).toEqual({});
  });
});

describe("fonte deduzida da marcação automática", () => {
  it("só gclid conta como Google; só fbclid como Meta", () => {
    expect(deduzirFonte({ gclid: "g" })).toMatchObject({ utm_source: "google" });
    expect(deduzirFonte({ fbclid: "f" })).toMatchObject({ utm_source: "meta" });
  });
  it("utm_source informado nunca é trocado", () => {
    expect(deduzirFonte({ utm_source: "instagram", fbclid: "f" }).utm_source).toBe("instagram");
  });
  it("sem nada continua sem origem (Direto)", () => {
    expect(deduzirFonte<{ utm_source?: string }>({}).utm_source).toBeUndefined();
  });
});
