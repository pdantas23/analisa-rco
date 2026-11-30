import { describe, expect, it } from "vitest";
import { passouUmDiaUtil, prazoUmDiaUtil } from "@/lib/dia-util";

// Horários em Teresina (UTC-3).
const t = (s: string) => new Date(s + "-03:00");

describe("parado em Novo há mais de 1 dia útil", () => {
  it("segunda 10h: prazo terça 10h", () => {
    expect(prazoUmDiaUtil(t("2026-11-30T10:00:00")).toISOString()).toBe(t("2026-12-01T10:00:00").toISOString());
  });
  it("sexta 15h: fim de semana não conta, prazo segunda 15h", () => {
    const sexta = t("2026-12-04T15:00:00");
    expect(prazoUmDiaUtil(sexta).toISOString()).toBe(t("2026-12-07T15:00:00").toISOString());
    expect(passouUmDiaUtil(sexta, t("2026-12-06T20:00:00"))).toBe(false); // domingo
    expect(passouUmDiaUtil(sexta, t("2026-12-07T15:01:00"))).toBe(true);
  });
  it("sábado: prazo segunda no mesmo horário", () => {
    expect(prazoUmDiaUtil(t("2026-12-05T09:00:00")).toISOString()).toBe(t("2026-12-07T09:00:00").toISOString());
  });
  it("antes de completar o prazo não destaca", () => {
    expect(passouUmDiaUtil(t("2026-11-30T10:00:00"), t("2026-12-01T09:59:00"))).toBe(false);
  });
});
