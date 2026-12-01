"use client";

import { useEffect, useMemo, useState } from "react";
import type { LeadPainel } from "@/lib/dados/tipos";
import { intervaloDoPeriodo, type Periodo } from "@/lib/indicadores";

const H = 3600_000;
const FUSO_MS = -3 * H; // Oeiras (PI), sem horário de verão
const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

type Barra = { chave: string; rotulo: string; rotuloLongo: string; total: number };

/** Leads por dia do período (ou por hora, quando o período é "Hoje"). Conta a partir da lista do painel. */
export function GraficoDias({ periodo }: { periodo: Periodo }) {
  const [leads, setLeads] = useState<{ criado_em: string }[] | null>(null);
  const [agora, setAgora] = useState<Date | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    fetch("/api/painel/leads", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const j = (await r.json()) as { leads: LeadPainel[]; agora: string };
        if (ativo) {
          setLeads(j.leads.map((l) => ({ criado_em: l.criado_em })));
          setAgora(new Date(j.agora));
        }
      })
      .catch(() => ativo && setErro(true));
    return () => {
      ativo = false;
    };
  }, []);

  const barras = useMemo<Barra[]>(() => {
    if (!leads || !agora) return [];
    const { inicio, fim } = intervaloDoPeriodo(periodo, agora);
    const porHora = periodo === "hoje";
    const passo = porHora ? H : 24 * H;
    const lista: Barra[] = [];
    for (let t = inicio.getTime(); t < fim.getTime(); t += passo) {
      const local = new Date(t + FUSO_MS);
      const dia = local.getUTCDate();
      const mes = local.getUTCMonth() + 1;
      lista.push(
        porHora
          ? { chave: String(t), rotulo: `${local.getUTCHours()}h`, rotuloLongo: `${local.getUTCHours()}h às ${local.getUTCHours() + 1}h`, total: 0 }
          : {
              chave: String(t),
              rotulo: `${dia}/${mes}`,
              rotuloLongo: `${DIAS_SEMANA[local.getUTCDay()]}, ${dia}/${String(mes).padStart(2, "0")}`,
              total: 0,
            },
      );
    }
    for (const l of leads) {
      const t = new Date(l.criado_em).getTime();
      if (t < inicio.getTime() || t >= fim.getTime()) continue;
      const i = Math.floor((t - inicio.getTime()) / passo);
      if (lista[i]) lista[i].total += 1;
    }
    return lista;
  }, [leads, agora, periodo]);

  const total = barras.reduce((s, b) => s + b.total, 0);
  const maximo = Math.max(1, ...barras.map((b) => b.total));
  const media = barras.length ? total / barras.length : 0;
  const pico = barras.reduce<Barra | null>((m, b) => (!m || b.total > m.total ? b : m), null);
  // Rótulos do eixo: no máximo ~10, para não amontoar.
  const cada = Math.max(1, Math.ceil(barras.length / 10));
  const porHora = periodo === "hoje";

  return (
    <article className="cartao flex min-h-[260px] flex-1 flex-col p-4 lg:min-h-0">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h2 className="text-sm font-bold text-tinta-2">{porHora ? "Leads por hora" : "Leads por dia"}</h2>
          <p className="text-sm text-tinta-3">Quando os contatos chegaram pelo site no período.</p>
        </div>
        {total > 0 && (
          <dl className="flex gap-6 text-sm">
            <div>
              <dt className="text-tinta-3">Média {porHora ? "por hora" : "por dia"}</dt>
              <dd className="font-bold text-marinho num">{media.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</dd>
            </div>
            {pico && (
              <div>
                <dt className="text-tinta-3">{porHora ? "Hora com mais leads" : "Dia com mais leads"}</dt>
                <dd className="font-bold text-marinho num">
                  {pico.rotuloLongo} · {pico.total}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {erro ? (
        <p className="mt-6 text-sm text-vermelho">Não foi possível carregar o gráfico agora.</p>
      ) : !leads ? (
        <div className="mt-3 flex-1 animate-pulse rounded-marca-md bg-fundo" aria-busy />
      ) : total === 0 ? (
        <p className="mt-6 flex flex-1 items-center justify-center text-sm text-tinta-3">Nenhum lead neste período.</p>
      ) : (
        <div className="mt-3 flex min-h-0 flex-1 flex-col" role="img" aria-label={`${total} leads no período, média de ${media.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${porHora ? "por hora" : "por dia"}`}>
          <div className="relative flex min-h-0 flex-1 gap-[3px] border-b border-linha">
            {/* linha da média */}
            <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-azul/40" style={{ bottom: `${(media / maximo) * 100}%` }} aria-hidden />
            {barras.map((b) => (
              <div key={b.chave} className="group relative min-w-0 flex-1">
                <div
                  className={`absolute inset-x-0 bottom-0 rounded-t-[4px] transition-colors ${b.total ? "bg-azul group-hover:bg-marinho" : "bg-linha"}`}
                  style={{ height: b.total ? `${Math.max(3, (b.total / maximo) * 100)}%` : "2px" }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-marca-sm bg-marinho px-2 py-1 text-xs font-semibold text-branco opacity-0 transition-opacity group-hover:opacity-100">
                  {b.rotuloLongo}: {b.total} {b.total === 1 ? "lead" : "leads"}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex gap-[3px]" aria-hidden>
            {barras.map((b, i) => (
              <span key={b.chave} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center text-[11px] text-tinta-3 num">
                {i % cada === 0 ? b.rotulo : ""}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
