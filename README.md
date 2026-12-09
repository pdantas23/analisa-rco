# Analisa: captura de leads e painel comercial

Página de captura do **Analisa, laboratório e clínica** (Oeiras, PI) e painel comercial do laboratório, num site só. Projeto da RCO Hub.

- **Página pública (`/`)**: oferta, serviços, prova de confiança e formulário de 3 campos (nome, WhatsApp e serviço), com captura de `utm_*`, `gclid` e `fbclid`, proteção contra robô e botão fixo de WhatsApp.
- **Lead salvo e aviso**: o servidor grava o lead no banco e só depois avisa o WhatsApp do comercial. Falha no aviso não perde o lead: fica na fila e é reenviado (espera crescente, até 8 tentativas), e aparece para a RCO no painel.
- **Painel (`/painel`)**: login (acessos criados pela RCO), pipeline com 5 etapas fixas (Novo, Em contato, Agendado, Compareceu, Perdido), registro de tentativas, motivo de perda, destaque para lead parado em Novo há mais de 1 dia útil, e dashboard com 6 indicadores calculados no servidor.

## Rodar no computador

```bash
npm install
npm run dev        # http://127.0.0.1:3600
```

Sem `SUPABASE_URL` no ambiente, roda em **modo local**: leads de exemplo de Oeiras e região em `.local/` (fora do git), login de desenvolvimento (`rco@analisa.local` / `rco` e `laboratorio@analisa.local` / `laboratorio`) e aviso de WhatsApp só no log. Para recomeçar os dados de exemplo, apague a pasta `.local/`.

Testes: `npm test` · tipos: `npm run typecheck`.

## Produção (EasyPanel da vps-apps)

1. Aplicar `supabase/migrations/001_analisa.sql` no Supabase `sb` (sufixo `_analisa`, só objetos novos, RLS ligada sem policy, funções só para `service_role`). O roteiro de ensaio com rollback está em `supabase/ensaio/`.
2. Variáveis de ambiente: ver `.env.example`.
3. Criar os acessos: `node --env-file=.env.local scripts/criar-acesso.mjs email "Nome" laboratorio` (ou `rco`). A senha provisória aparece uma vez no terminal.
4. Número do comercial que recebe o aviso (sem mexer em código):
   ```sql
   update config_analisa set valor = '5589999999999', atualizado_em = now() where chave = 'numero_comercial';
   ```
   Enquanto ele estiver vazio, os avisos esperam na fila sem gastar tentativa.
5. Build com o `Dockerfile` (saída `standalone`).

## O que ainda é provisório

Tudo marcado em `src/lib/conteudo.ts` (`CONTEUDO_PROVISORIO`) e com o selo "Provisório" nas telas fora de produção:

- texto da oferta, lista de serviços do formulário e motivos de perda (vêm do Luis com a Emilianna);
- fotos da equipe;
- ~~número do botão de WhatsApp~~ definido em 09/12/2026: (89) 99403-9196, em `WHATSAPP_ATENDIMENTO` (`NEXT_PUBLIC_WHATSAPP_BOTAO` troca, se preenchida);
- **fonte**: Plus Jakarta Sans no lugar de Pacaembu e Setar (comerciais, sem licença web). Trocar só no token `--font-marca` (`globals.css`) e em `layout.tsx`.

A identidade visual (cores, logos e símbolo) é a oficial do manual da marca. A cor só aparece por token (`globals.css`).
