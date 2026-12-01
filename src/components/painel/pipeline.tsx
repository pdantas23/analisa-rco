"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { BellOff, Clock3, PhoneCall, Search, X } from "lucide-react";
import { ETAPAS, MOTIVOS_PERDA, type Etapa } from "@/lib/conteudo";
import type { LeadPainel } from "@/lib/dados/tipos";
import { passouUmDiaUtil } from "@/lib/dia-util";
import { formatarWhatsapp, linkWhatsapp, soDigitos } from "@/lib/telefone";
import { haQuantoTempo } from "@/lib/tempo";
import { intervaloDoPeriodo } from "@/lib/indicadores";
import { IconeWhatsapp } from "../marca";
import { Seletor } from "../lp/seletor";
import { FiltroData, type FiltroPeriodo } from "./filtro-data";

const COR_ETAPA: Record<Etapa, string> = {
  novo: "bg-azul",
  em_contato: "bg-marinho",
  agendado: "bg-verde",
  compareceu: "bg-menta",
  perdido: "bg-vermelho",
};
const NOTAS_RAPIDAS = ["Não atendeu", "Mensagem enviada", "Pediu para chamar depois", "Agendou"];

/** Sessão encerrada: volta para a tela de entrada. */
const SESSAO_ENCERRADA = "Sua sessão terminou. Entre novamente.";
let aoSessaoEncerrada = () => {};

async function postar(url: string, corpo: unknown): Promise<{ ok: boolean; erro?: string; tentativas?: number }> {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    if (r.status === 401) {
      aoSessaoEncerrada();
      return { ok: false, erro: SESSAO_ENCERRADA };
    }
    const j = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, ...j } : { ok: false, erro: j.erro ?? "Não foi possível salvar. Tente de novo." };
  } catch {
    return { ok: false, erro: "Sem conexão. Confira a internet e tente de novo." };
  }
}

export function Pipeline({ papel }: { papel: "rco" | "laboratorio" }) {
  const router = useRouter();
  useEffect(() => {
    aoSessaoEncerrada = () => router.replace("/painel/entrar");
  }, [router]);
  const [leads, setLeads] = useState<LeadPainel[] | null>(null);
  const [agora, setAgora] = useState(() => new Date());
  const [busca, setBusca] = useState("");
  const [periodo, setPeriodo] = useState<FiltroPeriodo>("todos");
  const [arrastando, setArrastando] = useState<LeadPainel | null>(null);
  const [tentativa, setTentativa] = useState<LeadPainel | null>(null);
  const [perda, setPerda] = useState<LeadPainel | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const r = await fetch("/api/painel/leads", { cache: "no-store" });
      if (r.status === 401) return router.replace("/painel/entrar");
      const j = (await r.json()) as { leads: LeadPainel[]; agora: string };
      setLeads(j.leads);
      setAgora(new Date(j.agora));
    } catch {
      setAviso("Sem conexão. Os dados podem estar desatualizados.");
    }
  }, [router]);

  useEffect(() => {
    const primeira = setTimeout(carregar, 0);
    const t = setInterval(carregar, 30_000);
    return () => {
      clearTimeout(primeira);
      clearInterval(t);
    };
  }, [carregar]);

  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const filtrados = useMemo(() => {
    if (!leads) return [];
    const q = busca.trim().toLowerCase();
    const dq = soDigitos(q);
    const faixa = periodo === "todos" ? null : intervaloDoPeriodo(periodo, agora);
    return leads.filter((l) => {
      if (faixa) {
        const t = new Date(l.criado_em).getTime();
        if (t < faixa.inicio.getTime() || t >= faixa.fim.getTime()) return false;
      }
      return !q || l.nome.toLowerCase().includes(q) || (dq.length >= 3 && l.whatsapp.includes(dq));
    });
  }, [leads, busca, periodo, agora]);

  async function mover(lead: LeadPainel, etapa: Etapa, motivo?: string, motivoOutro?: string) {
    const antes = leads;
    setLeads((ls) => ls?.map((l) => (l.id === lead.id ? { ...l, etapa, etapa_alterada_em: new Date().toISOString(), motivo_perda: motivo ?? null, motivo_perda_outro: motivoOutro ?? null } : l)) ?? null);
    const r = await postar(`/api/painel/leads/${lead.id}/etapa`, { etapa, motivo, motivo_outro: motivoOutro });
    if (!r.ok) {
      setLeads(antes);
      setAviso(r.erro ?? null);
    }
    return r;
  }

  function soltar(e: DragEndEvent) {
    setArrastando(null);
    const lead = leads?.find((l) => l.id === e.active.id);
    const destino = e.over?.id as Etapa | undefined;
    if (!lead || !destino || destino === lead.etapa) return;
    if (destino === "perdido") setPerda(lead);
    else void mover(lead, destino);
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col lg:h-dvh">
      <div className="px-3 pb-3 pt-4 sm:px-4">
        <h1 className="text-2xl font-extrabold text-marinho">Leads</h1>
        <p className="mt-0.5 text-sm text-tinta-2">Contatos que chegaram pelo site. Arraste o card para mudar a etapa.</p>
        <div className="mt-3 flex gap-2 sm:gap-3">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Buscar lead por nome ou telefone</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-tinta-3" aria-hidden />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome ou telefone" className="campo min-h-11 pl-10 text-[15px]" />
          </label>
          <FiltroData valor={periodo} mudar={setPeriodo} />
        </div>
      </div>

      {aviso && (
        <div role="alert" className="mx-3 mb-2 flex sm:mx-4 items-center justify-between gap-3 rounded-marca-sm bg-vermelho-suave px-4 py-2 text-sm font-medium text-vermelho sm:mx-6">
          {aviso}
          <button onClick={() => setAviso(null)} aria-label="Fechar aviso">
            <X className="size-4" />
          </button>
        </div>
      )}

      <DndContext sensors={sensores} onDragStart={(e) => setArrastando(leads?.find((l) => l.id === e.active.id) ?? null)} onDragEnd={soltar} onDragCancel={() => setArrastando(null)}>
        <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto px-3 sm:px-4 lg:grid lg:grid-cols-5 lg:overflow-x-visible">
          {ETAPAS.map((etapa) => (
            <Coluna key={etapa.id} etapa={etapa.id} rotulo={etapa.rotulo} carregando={!leads}>
              {filtrados
                .filter((l) => l.etapa === etapa.id)
                .map((l) => (
                  <Cartao key={l.id} lead={l} agora={agora} papel={papel} aoRegistrar={() => setTentativa(l)} />
                ))}
            </Coluna>
          ))}
        </div>
        <DragOverlay>{arrastando && <CorpoCartao lead={arrastando} agora={agora} papel={papel} arrastando />}</DragOverlay>
      </DndContext>

      {tentativa && (
        <DialogoTentativa
          lead={tentativa}
          fechar={() => setTentativa(null)}
          salvo={(n) => setLeads((ls) => ls?.map((l) => (l.id === tentativa.id ? { ...l, tentativas: n, ultima_tentativa_em: new Date().toISOString() } : l)) ?? null)}
        />
      )}
      {perda && (
        <DialogoPerda
          lead={perda}
          fechar={() => setPerda(null)}
          confirmar={async (motivo, outro) => {
            const r = await mover(perda, "perdido", motivo, outro);
            if (r.ok) setPerda(null);
            return r.erro;
          }}
        />
      )}
    </div>
  );
}

function Coluna({ etapa, rotulo, carregando, children }: { etapa: Etapa; rotulo: string; carregando: boolean; children: React.ReactNode[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: etapa });
  return (
    <section
      ref={setNodeRef}
      aria-label={`${rotulo}: ${children.length} leads`}
      className={`flex min-h-0 w-[280px] shrink-0 flex-col rounded-t-marca lg:w-auto lg:min-w-0 transition-colors ${isOver ? "bg-azul-suave ring-2 ring-azul/40" : "bg-linha/40"}`}
    >
      <header className="flex items-center gap-2 px-4 pb-2 pt-3">
        <span className={`size-2.5 rounded-full ${COR_ETAPA[etapa]}`} aria-hidden />
        <h2 className="text-sm font-bold text-tinta">{rotulo}</h2>
        <span className="ml-auto rounded-full bg-branco px-2 py-0.5 text-xs font-bold text-tinta-2 num">{carregando ? "" : children.length}</span>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-2 pb-3 pt-1">
        {carregando
          ? Array.from({ length: 3 }, (_, i) => <div key={i} className="h-[150px] animate-pulse rounded-marca-md bg-branco/70" />)
          : children.length
            ? children
            : <p className="px-2 py-6 text-center text-sm text-tinta-3">Nenhum lead aqui</p>}
      </div>
    </section>
  );
}

function Cartao(p: { lead: LeadPainel; agora: Date; papel: "rco" | "laboratorio"; aoRegistrar: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: p.lead.id });
  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className={`touch-none ${isDragging ? "opacity-30" : ""}`} aria-roledescription="card arrastável">
      <CorpoCartao {...p} />
    </div>
  );
}

function CorpoCartao({ lead, agora, papel, aoRegistrar, arrastando }: { lead: LeadPainel; agora: Date; papel: "rco" | "laboratorio"; aoRegistrar?: () => void; arrastando?: boolean }) {
  const parado = lead.etapa === "novo" && passouUmDiaUtil(new Date(lead.etapa_alterada_em), agora);
  const avisoFalhou = papel === "rco" && lead.aviso_status !== "enviado";
  const parar = (e: React.PointerEvent | React.KeyboardEvent) => e.stopPropagation();
  return (
    <article
      className={`flex shrink-0 cursor-grab flex-col rounded-marca-md bg-branco p-3 shadow-marca transition-shadow active:cursor-grabbing ${arrastando ? "rotate-2 shadow-marca-forte" : ""} ${parado ? "ring-2 ring-vermelho/70" : ""}`}
    >
      <div className="flex items-start gap-2">
        <h3 className="truncate font-bold text-tinta" title={lead.nome}>
          {lead.nome}
        </h3>
        <span className="ml-auto shrink-0 text-xs text-tinta-3">{haQuantoTempo(lead.criado_em, agora)}</span>
      </div>
      <p className="text-sm text-tinta-2 num">{formatarWhatsapp(lead.whatsapp)}</p>
      <p className="mt-1 truncate text-sm font-medium text-azul" title={lead.servico}>
        {lead.servico}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {parado ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-vermelho-suave px-2 py-0.5 text-[11px] font-bold leading-tight text-vermelho">
            <Clock3 className="size-3 shrink-0" aria-hidden /> Sem contato há mais de 1 dia útil
          </span>
        ) : (
          <span className="rounded-full bg-fundo px-2 py-0.5 text-[11px] font-bold text-tinta-2 num">
            {lead.tentativas === 1 ? "1 tentativa" : `${lead.tentativas} tentativas`}
          </span>
        )}
        {avisoFalhou && (
          <span title={`Aviso no WhatsApp do comercial não enviado: ${lead.aviso_ultimo_erro ?? "pendente"}`} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-vermelho-suave px-1.5 py-0.5 text-[11px] font-bold text-vermelho">
            <BellOff className="size-3" aria-hidden /> Aviso
          </span>
        )}
      </div>
      {!arrastando && (
        <div className="mt-2.5 flex gap-2" onPointerDown={parar} onKeyDown={parar}>
          <a
            href={linkWhatsapp(lead.whatsapp)}
            target="_blank"
            rel="noopener"
            aria-label={`Abrir conversa com ${lead.nome} no WhatsApp`}
            title="Abrir no WhatsApp"
            className="grid size-9 shrink-0 place-items-center rounded-marca-sm text-verde transition-colors hover:bg-verde-suave"
          >
            <IconeWhatsapp className="size-5" />
          </a>
          <button onClick={aoRegistrar} className="botao botao-claro !min-h-9 flex-1 !rounded-marca-sm !px-2 text-[13px]">
            <PhoneCall className="size-4 shrink-0" aria-hidden /> <span className="hidden 2xl:inline">Registrar tentativa</span><span className="2xl:hidden">Tentativa</span>
          </button>
        </div>
      )}
    </article>
  );
}

function Dialogo({ titulo, fechar, children }: { titulo: string; fechar: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [fechar]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button className="absolute inset-0 bg-tinta/40" aria-label="Fechar" onClick={fechar} />
      <div role="dialog" aria-modal="true" aria-label={titulo} className="cartao relative w-full max-w-[420px] p-6 shadow-marca-forte">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-extrabold text-marinho">{titulo}</h2>
          <button onClick={fechar} aria-label="Fechar" className="grid size-8 place-items-center rounded-marca-sm text-tinta-2 hover:bg-fundo">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function DialogoTentativa({ lead, fechar, salvo }: { lead: LeadPainel; fechar: () => void; salvo: (n: number) => void }) {
  const [resultado, setResultado] = useState("");
  const [nota, setNota] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    const r = await postar(`/api/painel/leads/${lead.id}/tentativas`, {
      // Resultado e nota vão juntos no mesmo campo (ex.: "Não atendeu · ligar depois das 14h").
      nota: [resultado, nota.trim()].filter(Boolean).join(" · ").slice(0, 200) || null,
    });
    setEnviando(false);
    if (!r.ok) return setErro(r.erro ?? "");
    salvo(r.tentativas ?? lead.tentativas + 1);
    fechar();
  }
  return (
    <Dialogo titulo={`Tentativa com ${lead.nome.split(" ")[0]}`} fechar={fechar}>
      <form onSubmit={salvar} className="mt-4 flex flex-col gap-4">
        <p className="text-sm text-tinta-2">A data e a hora são gravadas sozinhas. Resultado e nota são opcionais.</p>
        <Seletor
          name="resultado"
          grupos={[{ grupo: "Como foi a tentativa", itens: NOTAS_RAPIDAS }]}
          placeholder="Escolha o resultado (opcional)"
          onEscolher={setResultado}
        />
        <label className="flex flex-col gap-1">
          <textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            maxLength={170}
            rows={4}
            aria-label="Nota da tentativa"
            placeholder="Nota (opcional)"
            className="campo min-h-28 resize-y py-3 leading-relaxed"
          />
          <span className="self-end text-xs text-tinta-3 num">{nota.length}/170</span>
        </label>
        {erro && <p role="alert" className="text-sm font-medium text-vermelho">{erro}</p>}
        <button className="botao w-full" disabled={enviando}>
          {enviando ? "Salvando" : "Salvar tentativa"}
        </button>
      </form>
    </Dialogo>
  );
}

function DialogoPerda({ lead, fechar, confirmar }: { lead: LeadPainel; fechar: () => void; confirmar: (motivo: string, outro?: string) => Promise<string | undefined> }) {
  const [motivo, setMotivo] = useState("");
  const [outro, setOutro] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!motivo) return setErro("Escolha o motivo da perda");
    if (motivo === "outro" && !outro.trim()) return setErro("Escreva o motivo");
    setEnviando(true);
    const r = await confirmar(motivo, motivo === "outro" ? outro.trim() : undefined);
    setEnviando(false);
    if (r) setErro(r);
  }
  return (
    <Dialogo titulo={`Por que ${lead.nome.split(" ")[0]} foi perdido?`} fechar={fechar}>
      <form onSubmit={enviar} className="mt-4 flex flex-col gap-2">
        {MOTIVOS_PERDA.map((m) => (
          <label key={m.valor} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-marca-sm px-3 ${motivo === m.valor ? "bg-azul-suave" : "hover:bg-fundo"}`}>
            <input type="radio" name="motivo" value={m.valor} checked={motivo === m.valor} onChange={() => setMotivo(m.valor)} className="size-4 accent-[var(--azul)]" />
            <span className="font-medium">{m.rotulo}</span>
          </label>
        ))}
        {motivo === "outro" && <input autoFocus value={outro} onChange={(e) => setOutro(e.target.value)} maxLength={200} placeholder="Qual foi o motivo?" className="campo mt-1" />}
        {erro && <p role="alert" className="text-sm font-medium text-vermelho">{erro}</p>}
        <p className="mt-1 text-xs text-tinta-3">O lead não é apagado: ele fica na coluna Perdido e conta no dashboard.</p>
        <button className="botao mt-2 w-full" disabled={enviando}>
          {enviando ? "Salvando" : "Mover para Perdido"}
        </button>
      </form>
    </Dialogo>
  );
}
