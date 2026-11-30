import { describe, expect, it } from "vitest";
import { formatarWhatsapp, linkWhatsapp, mascararTelefone, normalizarWhatsapp } from "@/lib/telefone";

describe("telefone", () => {
  it("máscara enquanto digita e ao colar com +55", () => {
    expect(mascararTelefone("8")).toBe("(8");
    expect(mascararTelefone("86999")).toBe("(86) 999");
    expect(mascararTelefone("8699991234")).toBe("(86) 9999-1234");
    expect(mascararTelefone("86999991234")).toBe("(86) 99999-1234");
    expect(mascararTelefone("+55 86 99999-1234")).toBe("(86) 99999-1234");
  });
  it("normaliza para só dígitos com 55 e recusa número inválido (mesma regra do banco)", () => {
    expect(normalizarWhatsapp("(86) 99999-1234")).toBe("5586999991234");
    expect(normalizarWhatsapp("5586999991234")).toBe("5586999991234");
    expect(normalizarWhatsapp("(86) 3462-1234")).toBe("558634621234");
    expect(normalizarWhatsapp("(86) 89999-1234")).toBeNull(); // 11 dígitos sem o 9
    expect(normalizarWhatsapp("(06) 99999-1234")).toBeNull(); // DDD começando com 0
    expect(normalizarWhatsapp("99999")).toBeNull();
  });
  it("formata e monta o link do WhatsApp", () => {
    expect(formatarWhatsapp("5586999991234")).toBe("(86) 99999-1234");
    expect(linkWhatsapp("5586999991234")).toBe("https://wa.me/5586999991234");
  });
});
