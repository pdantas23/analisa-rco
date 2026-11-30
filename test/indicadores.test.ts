import { describe, expect, it } from "vitest";
import { intervaloDoPeriodo, origensAgrupadas, porcentagem, rotuloOrigem } from "@/lib/indicadores";

describe("dashboard", () => {
  const agora = new Date("2026-11-30T02:00:00Z"); // 29/11 23:00 em Teresina
  it("períodos no fuso de Teresina, fim exclusivo", () => {
    const hoje = intervaloDoPeriodo("hoje", agora);
    expect(hoje.inicio.toISOString()).toBe("2026-11-29T03:00:00.000Z");
    expect(hoje.fim.toISOString()).toBe("2026-11-30T03:00:00.000Z");
    expect(intervaloDoPeriodo("7d", agora).inicio.toISOString()).toBe("2026-11-23T03:00:00.000Z");
    const passado = intervaloDoPeriodo("mes_passado", agora);
    expect(passado.inicio.toISOString()).toBe("2026-10-01T03:00:00.000Z");
    expect(passado.fim.toISOString()).toBe("2026-11-01T03:00:00.000Z");
  });
  it("origem: Meta e Google agrupados, sem utm vira direto", () => {
    expect(rotuloOrigem(null)).toBe("Direto ou sem campanha");
    expect(origensAgrupadas([
      { origem: "facebook", leads: 3 },
      { origem: "ig", leads: 2 },
      { origem: "google", leads: 4 },
      { origem: null, leads: 1 },
    ])).toEqual([
      { rotulo: "Meta (Facebook e Instagram)", leads: 5 },
      { rotulo: "Google", leads: 4 },
      { rotulo: "Direto ou sem campanha", leads: 1 },
    ]);
  });
  it("divisão por zero (null) vira traço", () => {
    expect(porcentagem(null)).toBe("-");
    expect(porcentagem(33.3)).toBe("33,3%");
  });
});
