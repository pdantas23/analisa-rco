-- Ensaio da 001 no sb real: aplica, chama cada função como service_role e DESFAZ tudo.
\set ON_ERROR_STOP on
begin;
\i /tmp/001_analisa.sql
\echo '== como service_role'
set local role service_role;
\echo '-- captura válida (celular com 11 dígitos, vira 55...)'
select capturar_lead_analisa('{"submission_id":"11111111-1111-4111-8111-111111111111","nome":"  Maria   Teste ","whatsapp":"(86) 99999-1234","servico":"Consulta médica","utm_source":"Meta","gclid":"g1"}');
\echo '-- mesmo submission_id de novo (duplo clique) -> duplicate true'
select capturar_lead_analisa('{"submission_id":"11111111-1111-4111-8111-111111111111","nome":"Maria Teste","whatsapp":"86999991234","servico":"Consulta médica"}');
\echo '-- mesmo telefone, envio novo -> lead novo, mesmo contato'
select capturar_lead_analisa('{"submission_id":"22222222-2222-4222-8222-222222222222","nome":"Maria T","whatsapp":"5586999991234","servico":"Hemograma","utm_source":"google"}');
select count(*) as leads, count(distinct contato_id) as contatos from leads_analisa;
\echo '-- honeypot, telefone inválido, serviço vazio, submission inválido'
select capturar_lead_analisa('{"submission_id":"33333333-3333-4333-8333-333333333333","nome":"Robo","whatsapp":"86999990000","servico":"x","website":"http://spam"}');
select capturar_lead_analisa('{"submission_id":"33333333-3333-4333-8333-333333333333","nome":"Joao","whatsapp":"8699999","servico":"x"}');
select capturar_lead_analisa('{"submission_id":"33333333-3333-4333-8333-333333333333","nome":"Joao","whatsapp":"86999990000","servico":"  "}');
select capturar_lead_analisa('{"submission_id":"nao-e-uuid","nome":"Joao","whatsapp":"86999990000","servico":"x"}');
\echo '-- freio: 3 do mesmo número em 10 min já existem? (2 até aqui) 3o ok, 4o rate_limited'
select capturar_lead_analisa('{"submission_id":"44444444-4444-4444-8444-444444444444","nome":"Maria","whatsapp":"86999991234","servico":"x"}')->>'ok' as terceiro;
select capturar_lead_analisa('{"submission_id":"55555555-5555-4555-8555-555555555555","nome":"Maria","whatsapp":"86999991234","servico":"x"}')->>'error' as quarto;

\echo '-- fila: reserva (3 pendentes) e não reserva de novo enquanto reservado'
select count(*) as reservados from reservar_avisos_analisa(10, 8);
select count(*) as reservados_de_novo from reservar_avisos_analisa(10, 8);
\echo '-- sucesso em um, falha em outro (backoff), falha sem contar, sucesso repetido é no-op'
select registrar_aviso_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), true);
select registrar_aviso_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), false, 'nao deve mudar');
select registrar_aviso_analisa((select id from leads_analisa where submission_id='22222222-2222-4222-8222-222222222222'), false, 'HTTP 500 evolution');
select registrar_aviso_analisa((select id from leads_analisa where submission_id='44444444-4444-4444-8444-444444444444'), false, 'numero nao configurado', 8, false);
select submission_id, aviso_status, aviso_tentativas, aviso_ultimo_erro, round(extract(epoch from aviso_proxima_em - now())/60) as proxima_min from leads_analisa order by criado_em;
\echo '-- teto: com teto 1, a falha encerra o reenvio (proxima nula)'
select registrar_aviso_analisa((select id from leads_analisa where submission_id='22222222-2222-4222-8222-222222222222'), false, 'de novo', 2);

\echo '-- pipeline'
select mover_etapa_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), 'em_contato', null);
select mover_etapa_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), 'compareceu', null);
select mover_etapa_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), 'perdido', null);
select mover_etapa_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), 'perdido', null, 'outro');
select mover_etapa_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), 'perdido', null, 'outro', 'mudou de cidade');
select mover_etapa_analisa((select id from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111'), 'cancelado', null);
select etapa, motivo_perda, motivo_perda_outro, compareceu_em is not null as compareceu_gravado from leads_analisa where submission_id='11111111-1111-4111-8111-111111111111';
select de, para, motivo from historico_etapas_analisa order by criado_em;
\echo '-- tentativas'
select registrar_tentativa_analisa((select id from leads_analisa where submission_id='22222222-2222-4222-8222-222222222222'), null, 'nao atendeu');
select registrar_tentativa_analisa((select id from leads_analisa where submission_id='22222222-2222-4222-8222-222222222222'), null, null);
select tentativas, primeira_tentativa_em is not null as tem_primeira from leads_analisa where submission_id='22222222-2222-4222-8222-222222222222';
\echo '-- indicadores (período = hoje inteiro)'
select jsonb_pretty(indicadores_analisa(now() - interval '1 day', now() + interval '1 day'));
\echo '-- período vazio: taxas e tempo nulos, sem erro'
select indicadores_analisa('2000-01-01', '2000-01-02');

\echo '== grants: anon e authenticated NAO executam nem leem'
reset role;
set local role anon;
do $$ begin
  begin perform capturar_lead_analisa('{}'::jsonb); raise notice 'anon EXECUTOU capturar (ERRADO)';
  exception when insufficient_privilege then raise notice 'anon: capturar_lead negado (ok)'; end;
  begin perform 1 from leads_analisa limit 1; raise notice 'anon LEU leads (ERRADO)';
  exception when insufficient_privilege then raise notice 'anon: leitura de leads negada (ok)'; end;
end $$;
reset role;
set local role authenticated;
do $$ begin
  begin perform indicadores_analisa(now(), now()); raise notice 'authenticated EXECUTOU indicadores (ERRADO)';
  exception when insufficient_privilege then raise notice 'authenticated: indicadores negado (ok)'; end;
  begin perform 1 from membros_analisa limit 1; raise notice 'authenticated LEU membros (ERRADO)';
  exception when insufficient_privilege then raise notice 'authenticated: leitura de membros negada (ok)'; end;
  begin perform _texto_analisa('x', 1); raise notice 'authenticated EXECUTOU helper (ERRADO)';
  exception when insufficient_privilege then raise notice 'authenticated: helper negado (ok)'; end;
end $$;
reset role;
rollback;
