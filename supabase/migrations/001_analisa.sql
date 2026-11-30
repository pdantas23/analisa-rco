-- ============================================================
-- 001 — Laboratório Analisa: captura de leads + painel comercial
--
-- Instância Supabase COMPARTILHADA da RCO (sb, vps-apps): todo objeto leva o
-- sufixo _analisa, nada de revogação em massa, nada de trigger. Só cria
-- objetos novos; não toca em nenhuma tabela ou função existente.
--
-- Acesso: RLS ligada e SEM policy em todas as tabelas. Anon e authenticated
-- não alcançam nada. Todo acesso passa pelo servidor Next com a service role,
-- que chama as funções abaixo (EXECUTE só para service_role).
--
-- Ordem da captura: valida → grava → responde. O aviso no WhatsApp do
-- comercial NÃO participa do aceite: o lead nasce com aviso_status
-- 'pendente' e o servidor consome a fila (reservar_avisos_analisa /
-- registrar_aviso_analisa), com reenvio e teto de tentativas.
--
-- Idempotente por submission_id (gerado no navegador e reaproveitado em
-- reenvio): o mesmo envio nunca vira dois leads nem dois avisos. O mesmo
-- telefone dias depois vira um lead NOVO ligado ao mesmo contato.
--
-- As 5 etapas são fixas (check). Lead nunca é apagado: Perdido é etapa.
-- Seguro de rodar mais de uma vez.
-- ============================================================

-- ---------- Tabelas ----------

create table if not exists public.contatos_analisa (
  id uuid primary key default gen_random_uuid(),
  -- Só dígitos: 55 + DDD + número (8 ou 9 dígitos).
  whatsapp text not null unique check (whatsapp ~ '^55[1-9][0-9]9?[0-9]{8}$'),
  nome text not null check (char_length(nome) between 2 and 120),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.leads_analisa (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  contato_id uuid not null references public.contatos_analisa (id),

  nome text not null check (char_length(nome) between 2 and 120),
  whatsapp text not null check (whatsapp ~ '^55[1-9][0-9]9?[0-9]{8}$'),
  servico text not null check (char_length(servico) between 1 and 80),

  pagina text,
  versao_pagina text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  gclid text,
  fbclid text,

  -- Pipeline: 5 etapas fixas.
  etapa text not null default 'novo'
    check (etapa in ('novo', 'em_contato', 'agendado', 'compareceu', 'perdido')),
  etapa_alterada_em timestamptz not null default now(),
  motivo_perda text check (motivo_perda is null or char_length(motivo_perda) between 1 and 80),
  motivo_perda_outro text check (motivo_perda_outro is null or char_length(motivo_perda_outro) between 1 and 200),
  -- Fica gravado mesmo se o lead sair de Compareceu depois (taxa de conversão = "chegaram em Compareceu").
  compareceu_em timestamptz,

  -- Tentativas de contato (contador para o card; detalhe em tentativas_analisa).
  tentativas integer not null default 0 check (tentativas >= 0),
  primeira_tentativa_em timestamptz,
  ultima_tentativa_em timestamptz,

  -- Fila do aviso no WhatsApp do comercial.
  aviso_status text not null default 'pendente' check (aviso_status in ('pendente', 'enviado', 'erro')),
  aviso_tentativas integer not null default 0 check (aviso_tentativas >= 0),
  aviso_ultimo_erro text,
  aviso_proxima_em timestamptz default now(),
  aviso_reservado_ate timestamptz,
  avisado_em timestamptz,

  criado_em timestamptz not null default now()
);

create index if not exists leads_analisa_criado_idx on public.leads_analisa (criado_em desc);
create index if not exists leads_analisa_contato_idx on public.leads_analisa (contato_id, criado_em desc);
create index if not exists leads_analisa_whatsapp_idx on public.leads_analisa (whatsapp, criado_em desc);
create index if not exists leads_analisa_aviso_idx
  on public.leads_analisa (aviso_proxima_em) where aviso_status <> 'enviado';

create table if not exists public.tentativas_analisa (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads_analisa (id),
  usuario_id uuid references auth.users (id) on delete set null,
  nota text check (nota is null or char_length(nota) between 1 and 200),
  criado_em timestamptz not null default now()
);
create index if not exists tentativas_analisa_lead_idx on public.tentativas_analisa (lead_id, criado_em);

create table if not exists public.historico_etapas_analisa (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads_analisa (id),
  de text not null,
  para text not null,
  motivo text,
  usuario_id uuid references auth.users (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists historico_etapas_analisa_lead_idx on public.historico_etapas_analisa (lead_id, criado_em);

-- Quem entra no painel: acessos criados pela RCO (sem cadastro aberto).
create table if not exists public.membros_analisa (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 2 and 80),
  papel text not null check (papel in ('rco', 'laboratorio')),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

-- Configuração editável sem mexer em código (ex.: número do comercial que recebe o aviso).
create table if not exists public.config_analisa (
  chave text primary key check (chave ~ '^[a-z_]{1,40}$'),
  valor text,
  atualizado_em timestamptz not null default now()
);
insert into public.config_analisa (chave, valor) values ('numero_comercial', null)
  on conflict (chave) do nothing;

-- Tabelas fechadas: RLS ligada, sem policy. Revogação nome a nome.
alter table public.contatos_analisa enable row level security;
alter table public.leads_analisa enable row level security;
alter table public.tentativas_analisa enable row level security;
alter table public.historico_etapas_analisa enable row level security;
alter table public.membros_analisa enable row level security;
alter table public.config_analisa enable row level security;
revoke all on table public.contatos_analisa from public, anon, authenticated;
revoke all on table public.leads_analisa from public, anon, authenticated;
revoke all on table public.tentativas_analisa from public, anon, authenticated;
revoke all on table public.historico_etapas_analisa from public, anon, authenticated;
revoke all on table public.membros_analisa from public, anon, authenticated;
revoke all on table public.config_analisa from public, anon, authenticated;

-- ---------- Funções auxiliares (internas) ----------

-- Texto opcional: trim, vazio vira null, corta no limite (origem nunca derruba o lead).
create or replace function public._texto_analisa(v text, limite integer)
returns text
language sql
immutable
as $$
  select nullif(left(btrim(coalesce(v, '')), limite), '')
$$;
revoke all on function public._texto_analisa(text, integer) from public;
revoke execute on function public._texto_analisa(text, integer) from anon, authenticated, service_role;

-- ---------- Captura ----------

create or replace function public.capturar_lead_analisa(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_submission uuid;
  v_nome text;
  v_whatsapp text;
  v_servico text;
  v_contato uuid;
  v_id uuid;
begin
  if payload is null or jsonb_typeof(payload) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'invalid_payload');
  end if;

  -- Armadilha anti-robô: campo escondido que pessoa não preenche.
  if coalesce(btrim(payload->>'website'), '') <> '' then
    return jsonb_build_object('ok', false, 'error', 'rejected');
  end if;

  begin
    v_submission := (payload->>'submission_id')::uuid;
  exception when others then
    v_submission := null;
  end;
  if v_submission is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_submission_id');
  end if;

  -- Repetição do mesmo envio (duplo clique, reenvio, reload): devolve o lead já salvo.
  select id into v_id from leads_analisa where submission_id = v_submission;
  if found then
    return jsonb_build_object('ok', true, 'lead_id', v_id, 'duplicate', true);
  end if;

  v_nome := regexp_replace(btrim(coalesce(payload->>'nome', '')), '\s+', ' ', 'g');
  if char_length(v_nome) < 2 or char_length(v_nome) > 120 then
    return jsonb_build_object('ok', false, 'error', 'invalid_name', 'field', 'nome');
  end if;

  v_whatsapp := regexp_replace(coalesce(payload->>'whatsapp', ''), '\D', '', 'g');
  if char_length(v_whatsapp) in (10, 11) then
    v_whatsapp := '55' || v_whatsapp;
  end if;
  if v_whatsapp !~ '^55[1-9][0-9]9?[0-9]{8}$'
     or (char_length(v_whatsapp) = 13 and substr(v_whatsapp, 5, 1) <> '9') then
    return jsonb_build_object('ok', false, 'error', 'invalid_whatsapp', 'field', 'whatsapp');
  end if;

  -- A lista de serviços vive no site (muda com o laboratório); aqui só o formato.
  v_servico := regexp_replace(btrim(coalesce(payload->>'servico', '')), '\s+', ' ', 'g');
  if char_length(v_servico) < 1 or char_length(v_servico) > 80 then
    return jsonb_build_object('ok', false, 'error', 'invalid_service', 'field', 'servico');
  end if;

  -- Freio contra repetição em massa do mesmo número (não é regra de qualificação).
  if (select count(*) from leads_analisa
      where whatsapp = v_whatsapp and criado_em > now() - interval '10 minutes') >= 3 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  -- Mesmo telefone em outro dia: reaproveita o contato (histórico não se perde).
  insert into contatos_analisa (whatsapp, nome) values (v_whatsapp, v_nome)
  on conflict (whatsapp) do update set nome = excluded.nome, atualizado_em = now()
  returning id into v_contato;

  insert into leads_analisa (
    submission_id, contato_id, nome, whatsapp, servico,
    pagina, versao_pagina,
    utm_source, utm_medium, utm_campaign, utm_content, utm_term, gclid, fbclid
  ) values (
    v_submission, v_contato, v_nome, v_whatsapp, v_servico,
    _texto_analisa(payload->>'pagina', 500),
    _texto_analisa(payload->>'versao_pagina', 40),
    _texto_analisa(payload->>'utm_source', 300),
    _texto_analisa(payload->>'utm_medium', 300),
    _texto_analisa(payload->>'utm_campaign', 300),
    _texto_analisa(payload->>'utm_content', 300),
    _texto_analisa(payload->>'utm_term', 300),
    _texto_analisa(payload->>'gclid', 300),
    _texto_analisa(payload->>'fbclid', 300)
  )
  on conflict (submission_id) do nothing
  returning id into v_id;

  if v_id is null then
    -- Corrida entre duas requisições com o mesmo submission_id: a outra gravou primeiro.
    select id into v_id from leads_analisa where submission_id = v_submission;
    return jsonb_build_object('ok', true, 'lead_id', v_id, 'duplicate', true);
  end if;

  return jsonb_build_object('ok', true, 'lead_id', v_id, 'duplicate', false);
end;
$$;

-- ---------- Fila do aviso no WhatsApp ----------

-- Reserva leads com aviso pendente (ou com erro e reenvio vencido) por 2 minutos.
-- FOR UPDATE SKIP LOCKED: dois processos nunca pegam o mesmo lead.
create or replace function public.reservar_avisos_analisa(p_limite integer default 10, p_teto integer default 8)
returns table (id uuid, nome text, whatsapp text, servico text, criado_em timestamptz, aviso_tentativas integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  return query
  with alvo as (
    select l.id
      from leads_analisa l
     where l.aviso_status <> 'enviado'
       and l.aviso_tentativas < p_teto
       and l.aviso_proxima_em is not null
       and l.aviso_proxima_em <= now()
       and (l.aviso_reservado_ate is null or l.aviso_reservado_ate < now())
     order by l.criado_em
     limit greatest(1, least(p_limite, 50))
     for update skip locked
  )
  update leads_analisa l
     set aviso_reservado_ate = now() + interval '2 minutes'
    from alvo
   where l.id = alvo.id
  returning l.id, l.nome, l.whatsapp, l.servico, l.criado_em, l.aviso_tentativas;
end;
$$;

-- Resultado de um envio. Falha: reenvio com espera crescente (2, 4, 8... até 60 min)
-- e, no teto, para de tentar (aviso_proxima_em nulo) mas segue visível como 'erro'.
-- p_contar = false: falha que não gasta tentativa (ex.: número do comercial ainda não configurado).
create or replace function public.registrar_aviso_analisa(
  p_lead uuid, p_sucesso boolean, p_erro text default null, p_teto integer default 8, p_contar boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tentativas integer;
  v_status text;
  v_proxima timestamptz;
begin
  select aviso_tentativas, aviso_status into v_tentativas, v_status
    from leads_analisa where id = p_lead for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if v_status = 'enviado' then
    return jsonb_build_object('ok', true, 'status', 'enviado', 'tentativas', v_tentativas);
  end if;

  if p_sucesso then
    update leads_analisa
       set aviso_status = 'enviado', aviso_tentativas = v_tentativas + 1, avisado_em = now(),
           aviso_ultimo_erro = null, aviso_proxima_em = null, aviso_reservado_ate = null
     where id = p_lead;
    return jsonb_build_object('ok', true, 'status', 'enviado', 'tentativas', v_tentativas + 1);
  end if;

  if p_contar then
    v_tentativas := v_tentativas + 1;
  end if;
  v_proxima := case
    when v_tentativas >= p_teto then null
    else now() + make_interval(mins => least(60, (2 ^ greatest(v_tentativas, 1))::integer))
  end;
  update leads_analisa
     set aviso_status = 'erro', aviso_tentativas = v_tentativas,
         aviso_ultimo_erro = _texto_analisa(p_erro, 300),
         aviso_proxima_em = v_proxima, aviso_reservado_ate = null
   where id = p_lead;
  return jsonb_build_object('ok', true, 'status', 'erro', 'tentativas', v_tentativas, 'proxima_em', v_proxima);
end;
$$;

-- ---------- Pipeline ----------

create or replace function public.mover_etapa_analisa(
  p_lead uuid, p_etapa text, p_usuario uuid, p_motivo text default null, p_motivo_outro text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_atual text;
  v_motivo text := _texto_analisa(p_motivo, 80);
  v_outro text := _texto_analisa(p_motivo_outro, 200);
begin
  if p_etapa is null or p_etapa not in ('novo', 'em_contato', 'agendado', 'compareceu', 'perdido') then
    return jsonb_build_object('ok', false, 'error', 'invalid_stage');
  end if;

  select etapa into v_atual from leads_analisa where id = p_lead for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if p_etapa = 'perdido' then
    if v_motivo is null then
      return jsonb_build_object('ok', false, 'error', 'missing_reason');
    end if;
    if v_motivo = 'outro' and v_outro is null then
      return jsonb_build_object('ok', false, 'error', 'missing_other_reason');
    end if;
    if v_motivo <> 'outro' then
      v_outro := null;
    end if;
  else
    v_motivo := null;
    v_outro := null;
  end if;

  if v_atual = p_etapa and p_etapa <> 'perdido' then
    return jsonb_build_object('ok', true, 'etapa', v_atual, 'changed', false);
  end if;

  update leads_analisa
     set etapa = p_etapa,
         etapa_alterada_em = now(),
         motivo_perda = v_motivo,
         motivo_perda_outro = v_outro,
         compareceu_em = case when p_etapa = 'compareceu' then coalesce(compareceu_em, now()) else compareceu_em end
   where id = p_lead;

  insert into historico_etapas_analisa (lead_id, de, para, motivo, usuario_id)
  values (p_lead, v_atual, p_etapa, coalesce(v_outro, v_motivo), p_usuario);

  return jsonb_build_object('ok', true, 'etapa', p_etapa, 'changed', true);
end;
$$;

create or replace function public.registrar_tentativa_analisa(p_lead uuid, p_usuario uuid, p_nota text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_total integer;
begin
  update leads_analisa
     set tentativas = tentativas + 1,
         primeira_tentativa_em = coalesce(primeira_tentativa_em, now()),
         ultima_tentativa_em = now()
   where id = p_lead
  returning tentativas into v_total;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  insert into tentativas_analisa (lead_id, usuario_id, nota)
  values (p_lead, p_usuario, _texto_analisa(p_nota, 200));

  return jsonb_build_object('ok', true, 'tentativas', v_total);
end;
$$;

-- ---------- Dashboard ----------
-- Regras exatas do levantamento (bloco 5). Período [p_inicio, p_fim). Divisão por zero = null.
--   recebidos              total de leads que entraram no período
--   por_etapa              quantos estão HOJE em cada uma das 5 etapas (situação atual, todos os leads)
--   taxa_contato           leads do período com 1+ tentativa ÷ recebidos, em %
--   taxa_conversao         leads do período que chegaram em Compareceu ÷ recebidos, em %
--   tempo_primeiro_contato média (segundos) entre o lead entrar e a 1ª tentativa, leads do período
--   por_origem             leads do período por utm_source (sem utm = null)
create or replace function public.indicadores_analisa(p_inicio timestamptz, p_fim timestamptz)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with periodo as (
    select * from leads_analisa where criado_em >= p_inicio and criado_em < p_fim
  ), base as (
    select count(*)::integer as recebidos,
           count(*) filter (where tentativas > 0)::integer as contatados,
           count(*) filter (where compareceu_em is not null)::integer as compareceram,
           avg(extract(epoch from (primeira_tentativa_em - criado_em)))
             filter (where primeira_tentativa_em is not null) as tempo_medio
      from periodo
  )
  select jsonb_build_object(
    'recebidos', b.recebidos,
    'contatados', b.contatados,
    'compareceram', b.compareceram,
    'taxa_contato', case when b.recebidos = 0 then null else round(100.0 * b.contatados / b.recebidos, 1) end,
    'taxa_conversao', case when b.recebidos = 0 then null else round(100.0 * b.compareceram / b.recebidos, 1) end,
    'tempo_primeiro_contato_s', case when b.tempo_medio is null then null else round(b.tempo_medio)::bigint end,
    'por_etapa', (
      select jsonb_object_agg(e.etapa, coalesce(c.n, 0))
        from unnest(array['novo', 'em_contato', 'agendado', 'compareceu', 'perdido']) as e(etapa)
        left join (select etapa, count(*)::integer as n from leads_analisa group by etapa) c using (etapa)
    ),
    'por_origem', coalesce((
      select jsonb_agg(jsonb_build_object('origem', o.origem, 'leads', o.n) order by o.n desc, o.origem)
        from (select lower(utm_source) as origem, count(*)::integer as n from periodo group by lower(utm_source)) o
    ), '[]'::jsonb)
  )
  from base b
$$;

-- ---------- Permissões ----------
-- Só o servidor (service_role) executa. Revogação nome a nome, nada em massa.
revoke all on function public.capturar_lead_analisa(jsonb) from public;
revoke all on function public.reservar_avisos_analisa(integer, integer) from public;
revoke all on function public.registrar_aviso_analisa(uuid, boolean, text, integer, boolean) from public;
revoke all on function public.mover_etapa_analisa(uuid, text, uuid, text, text) from public;
revoke all on function public.registrar_tentativa_analisa(uuid, uuid, text) from public;
revoke all on function public.indicadores_analisa(timestamptz, timestamptz) from public;

revoke execute on function public.capturar_lead_analisa(jsonb) from anon, authenticated;
revoke execute on function public.reservar_avisos_analisa(integer, integer) from anon, authenticated;
revoke execute on function public.registrar_aviso_analisa(uuid, boolean, text, integer, boolean) from anon, authenticated;
revoke execute on function public.mover_etapa_analisa(uuid, text, uuid, text, text) from anon, authenticated;
revoke execute on function public.registrar_tentativa_analisa(uuid, uuid, text) from anon, authenticated;
revoke execute on function public.indicadores_analisa(timestamptz, timestamptz) from anon, authenticated;

grant execute on function public.capturar_lead_analisa(jsonb) to service_role;
grant execute on function public.reservar_avisos_analisa(integer, integer) to service_role;
grant execute on function public.registrar_aviso_analisa(uuid, boolean, text, integer, boolean) to service_role;
grant execute on function public.mover_etapa_analisa(uuid, text, uuid, text, text) to service_role;
grant execute on function public.registrar_tentativa_analisa(uuid, uuid, text) to service_role;
grant execute on function public.indicadores_analisa(timestamptz, timestamptz) to service_role;
