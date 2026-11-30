# Registro de Decisões de Arquitetura (ADR)

> Cada decisão técnica relevante é registrada aqui com contexto, decisão e consequências.
> Status: 🟡 Proposta · ✅ Aceita · ❌ Substituída.

---

## ADR-001 — Aplicação full-stack única com Next.js + TypeScript
**Status:** 🟡 Proposta

**Contexto:** projeto pequeno, mantido por uma pessoa, com site público, painel admin e webhook do WhatsApp.

**Decisão:** uma única aplicação **Next.js (App Router) + TypeScript**, com:
- páginas públicas renderizadas no servidor (bom para SEO e performance);
- painel `/admin` protegido;
- rota `/api/whatsapp/webhook` para o chatbot;
- regras de negócio isoladas em `src/server/` (camada de domínio), fora dos componentes React.

**Consequências:** um só deploy e uma só linguagem. Se o chatbot crescer, a camada `src/server/chatbot` pode ser extraída para um serviço separado sem reescrita.

---

## ADR-002 — PostgreSQL + Prisma
**Status:** ✅ Aceita (Etapa 1)

**Decisão:** **PostgreSQL** gerenciado (Neon ou Supabase, plano gratuito) com **Prisma ORM 7** e migrações versionadas no repositório. Validação de entrada com **Zod**.

**Detalhes do Prisma 7:** conexão via driver adapter (`@prisma/adapter-pg`), configuração em `prisma.config.ts` e client gerado em `src/generated/prisma` (fora do Git, gerado no `postinstall`). Em desenvolvimento, o banco local sobe com `docker compose` (PostgreSQL 17).

**Consequências:** dados relacionais (pedidos, cardápio, clientes) bem modelados, migrações rastreáveis e tipos gerados automaticamente.

---

## ADR-003 — WhatsApp Cloud API oficial em coexistência com o app WhatsApp Business
**Status:** ✅ Aceita (atualizada em 2026-11-23 após respostas de Q-01 e Q-12)

**Contexto:**
- O restaurante não terá número exclusivo e quer continuar usando o **app WhatsApp Business** no celular (Q-12).
- O cardápio da semana será **enviado ativamente** aos clientes (Q-01).
- Bibliotecas não oficiais (whatsapp-web.js, Baileys) são grátis, mas violam os termos e podem levar ao **banimento do número**.

**Decisão:** usar a **WhatsApp Business Cloud API** oficial no **modo coexistência**: o número atual do WhatsApp Business é conectado à API pelo *Embedded Signup* e continua funcionando no app do celular. O chatbot é uma **máquina de estados** própria, persistida em `Conversation`, sem depender de plataformas de chatbot de terceiros.

**Consequências:**
- O número não muda e as conversas aparecem no celular da gerente.
- Mensagens enviadas pelo app continuam gratuitas. As enviadas pela API seguem a tabela da Meta, e o envio ativo do cardápio é um **template de marketing**, cobrado por mensagem e com aprovação prévia.
- O webhook recebe também as mensagens que a gerente envia pelo app (eventos de "eco"), o que permite **pausar o bot** naquela conversa (RN-29).
- Aparelhos vinculados (WhatsApp Web/Desktop) são desconectados na ativação, e algumas funções do app podem ficar limitadas. Conferir a lista atual da Meta antes de ativar.
- Limite de vazão de 20 mensagens/s por número, mais que suficiente para o volume do restaurante.

**Alternativas avaliadas:**
- **Provedor BSP** (360dialog, Twilio, Z-API etc.): facilita o onboarding de coexistência, mas acrescenta mensalidade. Fica como plano B se o cadastro direto na Meta travar.
- **Só recursos nativos do app** (saudação, respostas rápidas, listas de transmissão): plano provisório até o bot ficar pronto.

---

## ADR-004 — Autenticação com Better Auth e papéis
**Status:** ✅ Aceita (Etapa 1). Substitui a proposta inicial de Auth.js.

**Contexto:** o Auth.js v5 (NextAuth) continua em versão beta, e o projeto Auth.js passou a ser mantido pela equipe do Better Auth, que hoje é a recomendação para projetos novos. O Better Auth tem login por e-mail e senha pronto (com hash seguro e limite de tentativas), adaptador para Prisma e integração com Next.js 16.

**Decisão:** **Better Auth** com e-mail e senha para a gerente.
- **Cadastro público desligado**: a conta da gerente é criada pelo seed (`npm run db:seed`).
- Sessão em cookie `httpOnly`, válida por 30 dias (a gerente usa o painel no caixa todos os dias).
- **Autorização em duas camadas:** `src/proxy.ts` (antigo middleware do Next) faz uma checagem rápida do cookie e manda para `/login`. A verificação de verdade, com sessão válida e papel `ADMIN`, fica em `requirePanelUser()` (`src/server/auth/session.ts`). Essa função deve ser chamada em toda página, Server Action e rota que lê ou altera dados do painel.
- Proteção contra CSRF: o Better Auth recusa logins vindos de endereço diferente de `BETTER_AUTH_URL`.
- No futuro, clientes podem entrar por **código via WhatsApp** (OTP), já que o telefone é a identidade natural deles (plugin de telefone/OTP do Better Auth).

---

## ADR-005 — UI: Tailwind CSS + shadcn/ui; kanban com dnd-kit
**Status:** 🟡 Proposta

**Decisão:** **Tailwind CSS 4** + **shadcn/ui** (componentes acessíveis, copiados para `src/components/ui` com `npx shadcn add <componente>`), **dnd-kit** para arrastar no kanban, **TanStack Query** para atualização periódica dos pedidos (polling a cada ~10s no MVP; tempo real via SSE ou Supabase Realtime se precisar).

---

## ADR-006 — Impressão via CSS de impressão
**Status:** 🟡 Proposta

**Decisão:** páginas dedicadas de impressão (`/admin/cardapio/[semana]/imprimir`, `/admin/pedidos/imprimir`) com `@media print` e o `window.print()` do navegador. Assim o resultado também pode ser salvo em PDF. Se houver **impressora térmica** (Q-08), avaliar um layout de 58/80mm.

---

## ADR-007 — Hospedagem e qualidade
**Status:** 🟡 Proposta

**Decisão:**
- Deploy na **Vercel** (app) + **Neon/Supabase** (banco), com custo inicial zero ou muito baixo.
- **GitHub Actions**: lint (ESLint), formatação (Prettier), checagem de tipos, testes (**Vitest** para domínio/chatbot, **Playwright** para fluxos críticos).
- Commits no padrão **Conventional Commits**, branches por funcionalidade e PRs para `main`.
- Variáveis sensíveis só em `.env` (nunca commitadas), com `.env.example` documentado.

---

## ADR-008 — Dados sensíveis só em variáveis de ambiente
**Status:** ✅ Aceita

**Contexto:** a chave Pix do restaurante (RN-79), os tokens da API do WhatsApp e o segredo de autenticação não podem vazar.

**Decisão:** dados sensíveis ficam **só em variáveis de ambiente** (`.env` local, Environment Variables na Vercel). Nunca no código, no banco ou no Git. O `.env` está no `.gitignore`, e o `.env.example` lista os nomes das variáveis **sem valores reais**. As variáveis são validadas com Zod na inicialização (`src/lib/env.ts`), e o app não sobe se faltar alguma.

**Consequências:** trocar a chave Pix exige alterar a variável no servidor e reiniciar o app, não dá para trocar pelo painel. Em troca, ninguém com acesso ao banco ou ao repositório vê esses dados.

---

## ADR-009 — Feriados nacionais calculados no próprio sistema
**Status:** ✅ Aceita (Etapa 1)

**Contexto:** a proposta inicial (RN-03) era importar os feriados da BrasilAPI. Uma dependência externa pode ficar fora do ar, e a lista de feriados nacionais é fixa em lei, com uma única data móvel: a Paixão de Cristo, que depende da Páscoa.

**Decisão:** calcular os feriados nacionais em `src/server/calendar/holidays.ts` (Páscoa pelo algoritmo de Meeus/Jones/Butcher), com testes. O seed grava os do ano atual e do seguinte, e a gerente cadastra os estaduais, os municipais e as folgas.

**Consequências:** nenhuma dependência de rede. Se uma lei criar ou mudar um feriado nacional, basta alterar a lista no arquivo e o teste correspondente.
