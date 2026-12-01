"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ETAPAS } from "@/lib/conteudo";
import { origensAgrupadas, PERIODOS, porcentagem, type Indicadores, type Periodo } from "@/lib/indicadores";
import { duracao } from "@/lib/tempo";
import { GraficoDias } from "./grafico-dias";

const COR_ETAPA: Record<string, string> = { novo: "bg-azul", em_contato: "bg-marinho", agendado: "bg-verde", compareceu: "bg-menta", perdido: "bg-vermelho" };

function Numero({ titulo, valor, legenda, destaque }: { titulo: string; valor: string; legenda: string; destaque?: boolean }) {
  return (
    <article className="cartao flex flex-col gap-0.5 p-4">
      <h2 className="text-sm font-bold text-tinta-2">{titulo}</h2>
      <p className={`text-3xl font-extrabold num ${destaque ? "text-azul" : "text-marinho"}`}>{valor}</p>
      <p className="text-sm text-tinta-3">{legenda}</p>
    </article>
  );
}

export function Dashboard() {
  const router = useRouter();
  const [periodo, setPeriodo] = useState<Periodo>("30d");
  const [dados, setDados] = useState<{ periodo: Periodo; indicadores: Indicadores } | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;
    fetch(`/api/painel/indicadores?periodo=${periodo}`, { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) return router.replace("/painel/entrar");
        if (!r.ok) throw new Error();
        const j = await r.json();
        if (ativo) {
          setDados(j);
          setErro("");
        }
      })
      .catch(() => ativo && setErro("Não foi possível carregar os números agora. Tente de novo."));
    return () => {
      ativo = false;
    };
  }, [periodo, router]);

  const i = dados?.periodo === periodo ? dados.indicadores : null;
  const origens = i ? origensAgrupadas(i.por_origem) : [];
  const maxOrigem = Math.max(1, ...origens.map((o) => o.leads));

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto px-3 pb-3 pt-3 sm:px-4 lg:h-dvh lg:overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-marinho">Dashboard</h1>
          <p className="mt-1 text-tinta-2">Como está o atendimento dos contatos que chegam pelo site.</p>
        </div>
        <div role="radiogroup" aria-label="Período" className="flex flex-wrap gap-1 rounded-marca-md bg-branco p-1 shadow-marca">
          {PERIODOS.map((p) => (
            <button
              key={p.id}
              role="radio"
              aria-checked={periodo === p.id}
              onClick={() => setPeriodo(p.id)}
              className={`rounded-marca-sm px-3 py-2 text-sm font-bold ${periodo === p.id ? "bg-azul text-branco" : "text-tinta-2 hover:bg-fundo"}`}
            >
              {p.rotulo}
            </button>
          ))}
        </div>
      </div>

      {erro && <p role="alert" className="mt-4 rounded-marca-sm bg-vermelho-suave px-4 py-3 text-sm font-medium text-vermelho">{erro}</p>}

      <div className={`mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 ${i ? "" : "opacity-50"}`} aria-busy={!i}>
        <Numero titulo="Leads recebidos" valor={i ? String(i.recebidos) : "-"} legenda="Contatos que chegaram pelo site no período." />
        <Numero titulo="Taxa de contato" valor={i ? porcentagem(i.taxa_contato) : "-"} legenda={i ? `${i.contatados} de ${i.recebidos} receberam ao menos uma tentativa.` : "Leads com tentativa registrada."} destaque />
        <Numero titulo="Taxa de conversão" valor={i ? porcentagem(i.taxa_conversao) : "-"} legenda={i ? `${i.compareceram} de ${i.recebidos} chegaram a comparecer.` : "Leads que compareceram."} destaque />
        <Numero titulo="Tempo até o 1º contato" valor={i ? duracao(i.tempo_primeiro_contato_s) : "-"} legenda="Média entre o lead chegar e a primeira tentativa." />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <article className="cartao p-4">
          <h2 className="text-sm font-bold text-tinta-2">Leads por etapa hoje</h2>
          <p className="text-sm text-tinta-3">Situação atual de todos os leads, em cada coluna do pipeline.</p>
          <ul className="mt-3 grid grid-cols-5 gap-2">
            {ETAPAS.map((e) => (
              <li key={e.id} className="flex flex-col items-center gap-1 rounded-marca-sm bg-fundo px-1 py-3 text-center">
                <span className={`size-2.5 rounded-full ${COR_ETAPA[e.id]}`} aria-hidden />
                <span className="text-2xl font-extrabold text-marinho num">{i ? (i.por_etapa[e.id] ?? 0) : "-"}</span>
                <span className="text-[11px] font-semibold leading-tight text-tinta-2">{e.rotulo}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="cartao p-4">
          <h2 className="text-sm font-bold text-tinta-2">Leads por origem</h2>
          <p className="text-sm text-tinta-3">De qual campanha vieram os contatos do período.</p>
          {i && !origens.length && <p className="mt-6 text-sm text-tinta-3">Nenhum lead no período.</p>}
          <ul className="mt-3 flex flex-col gap-2.5">
            {origens.map((o) => (
              <li key={o.rotulo}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-semibold text-tinta">{o.rotulo}</span>
                  <span className="font-bold text-marinho num">{o.leads}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-fundo">
                  <div className="h-2 rounded-full bg-azul" style={{ width: `${(o.leads / maxOrigem) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
                </article>
      </div>

      <div className="mt-3 flex min-h-0 flex-1 flex-col">
        <GraficoDias periodo={periodo} />
      </div>
    </div>
  );
}
