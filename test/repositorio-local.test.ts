import { describe, expect, it } from "vitest";
import { calcularIndicadores, criarRepositorioLocal, type Banco } from "@/lib/dados/local";
import { gerarSemente } from "@/lib/dados/semente";

const vazio = (): Banco => ({ leads: [], contatos: [], tentativas: [], historico: [], numero_comercial: null });
const sub = (n: number) => `${String(n).padStart(8, "0")}-1111-4111-8111-111111111111`;

describe("repositório local (mesmas regras da migration 001)", () => {
  it("captura idempotente por submission_id; mesmo telefone dias depois = lead novo, mesmo contato", async () => {
    let agora = new Date("2026-11-30T12:00:00Z");
    const b = vazio();
    const repo = criarRepositorioLocal(b, () => {}, () => agora);
    const p = { submission_id: sub(1), nome: "Maria", whatsapp: "(89) 99999-1234", servico: "Consulta médica" };
    expect(await repo.capturarLead(p)).toMatchObject({ ok: true, duplicate: false });
    expect(await repo.capturarLead(p)).toMatchObject({ ok: true, duplicate: true });
    agora = new Date("2026-12-03T12:00:00Z");
    expect(await repo.capturarLead({ ...p, submission_id: sub(2) })).toMatchObject({ ok: true, duplicate: false });
    expect(b.leads).toHaveLength(2);
    expect(new Set(b.leads.map((l) => l.contato_id)).size).toBe(1);
    expect(await repo.capturarLead({ ...p, submission_id: sub(3), website: "spam" })).toMatchObject({ ok: false, error: "rejected" });
  });

  it("perdido exige motivo (e texto quando 'outro'); compareceu fica gravado mesmo se sair da etapa", async () => {
    const b = vazio();
    const repo = criarRepositorioLocal(b);
    const { lead_id } = await repo.capturarLead({ submission_id: sub(1), nome: "José", whatsapp: "89999991234", servico: "x" });
    expect(await repo.moverEtapa(lead_id!, "compareceu", null)).toEqual({ ok: true });
    expect(await repo.moverEtapa(lead_id!, "perdido", null)).toEqual({ ok: false, error: "missing_reason" });
    expect(await repo.moverEtapa(lead_id!, "perdido", null, "outro")).toEqual({ ok: false, error: "missing_other_reason" });
    expect(await repo.moverEtapa(lead_id!, "perdido", null, "outro", "Mudou de cidade")).toEqual({ ok: true });
    expect(await repo.moverEtapa(lead_id!, "inventada", null)).toEqual({ ok: false, error: "invalid_stage" });
    expect(b.leads[0]).toMatchObject({ etapa: "perdido", motivo_perda: "outro", motivo_perda_outro: "Mudou de cidade" });
    expect(b.leads[0].compareceu_em).not.toBeNull();
    expect(b.historico.map((h) => h.para)).toEqual(["compareceu", "perdido"]);
  });

  it("tentativa soma o contador e grava a primeira; fila reserva e não repete; falha agenda reenvio", async () => {
    const agora = new Date("2026-11-30T12:00:00Z");
    const b = vazio();
    const repo = criarRepositorioLocal(b, () => {}, () => agora);
    const { lead_id } = await repo.capturarLead({ submission_id: sub(1), nome: "Ana", whatsapp: "89999991234", servico: "x" });
    expect(await repo.registrarTentativa(lead_id!, null, "Não atendeu")).toEqual({ ok: true, tentativas: 1 });
    expect(await repo.registrarTentativa(lead_id!, null)).toEqual({ ok: true, tentativas: 2 });
    expect(b.leads[0].primeira_tentativa_em).toBe(agora.toISOString());
    expect(await repo.reservarAvisos(10, 8)).toHaveLength(1);
    expect(await repo.reservarAvisos(10, 8)).toHaveLength(0); // reservado por 2 minutos
    await repo.registrarAviso(lead_id!, false, "Evolution HTTP 500", 8, true);
    expect(b.leads[0]).toMatchObject({ aviso_status: "erro", aviso_tentativas: 1, aviso_ultimo_erro: "Evolution HTTP 500" });
    expect(new Date(b.leads[0].aviso_proxima_em!).getTime() - agora.getTime()).toBe(2 * 60_000);
    await repo.registrarAviso(lead_id!, true, null, 8, true);
    expect(b.leads[0].aviso_status).toBe("enviado");
  });

  it("indicadores: regras exatas do bloco 5 e divisão por zero = null", () => {
    const b = gerarSemente(new Date("2026-11-30T15:00:00Z"));
    const i = calcularIndicadores(b.leads, new Date("2026-10-01T03:00:00Z"), new Date("2026-12-01T03:00:00Z"));
    const p = b.leads.filter((l) => l.criado_em >= "2026-10-01T03:00:00.000Z" && l.criado_em < "2026-12-01T03:00:00.000Z");
    expect(i.recebidos).toBe(p.length);
    expect(i.contatados).toBe(p.filter((l) => l.tentativas > 0).length);
    expect(i.compareceram).toBe(p.filter((l) => l.compareceu_em).length);
    expect(i.taxa_contato).toBeCloseTo((100 * i.contatados) / i.recebidos, 1);
    expect(Object.values(i.por_etapa).reduce((a, n) => a + n, 0)).toBe(b.leads.length); // situação atual de todos
    expect(i.por_origem.reduce((a, o) => a + o.leads, 0)).toBe(i.recebidos);
    const nada = calcularIndicadores(b.leads, new Date("2000-01-01"), new Date("2000-01-02"));
    expect(nada).toMatchObject({ recebidos: 0, taxa_contato: null, taxa_conversao: null, tempo_primeiro_contato_s: null, por_origem: [] });
  });

  it("dados de exemplo: as 5 etapas, origens Meta e Google e um lead parado em Novo", () => {
    const b = gerarSemente(new Date("2026-11-30T15:00:00Z"));
    const etapas = new Set(b.leads.map((l) => l.etapa));
    expect([...etapas].sort()).toEqual(["agendado", "compareceu", "em_contato", "novo", "perdido"]);
    expect(b.leads.some((l) => l.utm_source === "meta") && b.leads.some((l) => l.utm_source === "google")).toBe(true);
    expect(b.leads.every((l) => /^55899\d{8}$/.test(l.whatsapp))).toBe(true);
  });
});
