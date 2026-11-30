# 🍲 RBS – Refeições Bem Servir

Sistema do restaurante **RBS – Refeições Bem Servir**: gestão do cardápio semanal, chatbot de atendimento no WhatsApp Business e central de pedidos de marmita, com um site público que mostra o cardápio do dia.

> **Status:** 🏗️ Etapas 0 e 1 concluídas: banco de dados, login da gerente e estrutura do painel. Próxima etapa: **Etapa 2 — Gestão do cardápio**.

---

## Sumário
- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Stack](#stack)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Regras de negócio definidas](#regras-de-negócio-definidas)
- [Questões em aberto](#questões-em-aberto)
- [Documentação](#documentação)
- [Como contribuir](#como-contribuir)

---

## Visão geral

```
 ┌──────────────┐  publica   ┌──────────┐  consulta  ┌──────────────┐
 │ Painel Admin │ ─────────► │  Banco   │ ◄───────── │ Chatbot      │ ◄──► Clientes
 │ (cardápio,   │            │ (Postgres)│ ─────────► │ WhatsApp     │      (WhatsApp)
 │ pedidos,     │ ◄───────── │          │  pedidos e  └──────────────┘
 │ feedbacks)   │   kanban   └──────────┘  feedbacks
 └──────────────┘                 │
                                  ▼
                         ┌────────────────┐
                         │ Site público   │ ◄── Visitantes
                         │ (cardápio do   │
                         │  dia)          │
                         └────────────────┘
```

Fluxo central: **cardápio → chatbot → pedidos**.

## Funcionalidades

**Site público (deslogado)**
- Cardápio **do dia** (a semana inteira não é exposta, para proteger contra cópia)
- Aviso de feriado/dia fechado

**Painel da gerente**
- 📋 **Cardápio semanal** a partir de um modelo personalizável (seções, itens fixos, título e rodapé), com rascunho/publicação e **impressão** no formato atual ([exemplo](docs/referencias/cardapio-exemplo.jpg))
- 🤖 **Chatbot**: edição dos textos e envio do cardápio da semana aos clientes
- ⚙️ **Configurações**: horário limite de pedidos, dia/hora do envio, tamanhos e preços das marmitas
- 🧾 **Pedidos de marmita** em **kanban** (Para fazer → Em preparação → Finalizado), com **impressão**
- 💬 **Solicitações, elogios e reclamações**, separados por tipo
- 📅 Feriados e dias fechados

**Chatbot WhatsApp** (no mesmo número do WhatsApp Business do restaurante)
1. Ver cardápio
2. Pedir marmita
3. Solicitações, elogios ou reclamações

**Futuro:** clientes com login fazendo pedidos pelo site.

## Stack

| Camada | Tecnologia |
|--------|------------|
| App (front + back) | Next.js 16 (App Router) + React 19 + TypeScript |
| UI | Tailwind CSS, shadcn/ui, dnd-kit (kanban) |
| Banco | PostgreSQL + Prisma ORM 7 |
| Validação | Zod |
| Autenticação | Better Auth (e-mail e senha), com papéis `ADMIN` / `STAFF` / `CUSTOMER` |
| WhatsApp | WhatsApp Cloud API oficial (Meta) em **coexistência** com o app WhatsApp Business |
| Testes | Vitest (unidade/domínio), Playwright (E2E, a partir da Etapa 2) |
| Qualidade | ESLint, Prettier, Husky, Conventional Commits, GitHub Actions |
| Deploy | Vercel + Neon/Supabase |

Justificativas em [docs/DECISOES.md](docs/DECISOES.md).

## Estrutura do repositório

Estrutura atual e planejada (✔ = já existe):

```
res-bem-servir/
├── .github/workflows/ci.yml    # ✔ CI: formatação, lint, tipos, testes e build
├── docs/                       # ✔ Documentação de negócio e técnica
├── prisma/                     # ✔ schema.prisma, migrações e seed
├── src/
│   ├── app/                    # ✔ Rotas do Next.js
│   │   ├── login/              # ✔ Login da gerente
│   │   ├── admin/              # ✔ Painel (Início + páginas das próximas etapas)
│   │   └── api/auth/           # ✔ Rotas do Better Auth
│   │   ├── (public)/           # Site público
│   │   ├── admin/              # Painel da gerente
│   │   └── api/whatsapp/       # Webhook do chatbot
│   ├── components/             # ✔ Componentes de UI (shadcn/ui em components/ui)
│   ├── server/                 # ✔ Regras de negócio (domínio) — ver src/server/README.md
│   │   ├── auth/               # ✔ session.ts: requirePanelUser() (RN-60, RN-62)
│   │   ├── settings/           # ✔ defaults.ts: valores padrão das configurações
│   │   ├── calendar/           # ✔ holidays.ts: feriados nacionais (RN-03)
│   │   ├── menu/               # ✔ week-period.ts (RN-10, RN-18, RN-19)
│   │   ├── orders/
│   │   ├── feedback/
│   │   └── chatbot/            # Máquina de estados + cliente WhatsApp
│   ├── generated/prisma/       # Prisma Client gerado (fora do Git)
│   ├── proxy.ts                # ✔ Proteção rápida do /admin
│   └── lib/                    # ✔ db, auth, env (variáveis validadas), utils
├── docker-compose.yml          # ✔ PostgreSQL local
└── .env.example                # ✔ Variáveis de ambiente (sem valores reais)
```

## Regras de negócio definidas

> Resumo. Detalhes, fluxos e histórico em [docs/ESTUDO_DE_NEGOCIO.md](docs/ESTUDO_DE_NEGOCIO.md).
> ✅ definida · 🟡 proposta (a validar)

**Funcionamento**
- ✅ RN-01/02: abre de segunda a sexta; feriados nesses dias são dias fechados.
- ✅ RN-05/06: restaurante das **11h às 14h**; entregas até **12h**.

**Cardápio**
- ✅ RN-10: cardápio semanal, organizado por dia.
- ✅ RN-11: modelo **totalmente personalizável** (seções/colunas, ordem, itens fixos, título e rodapé). Padrão: Carnes · Complementos · Saladas, como no cardápio atual. Itens pré-preenchidos também são editáveis.
- ✅ RN-13: o chatbot usa sempre o cardápio publicado mais recente.
- ✅ RN-14/18: impressão em 1 página A4 no layout do [exemplo](docs/referencias/cardapio-exemplo.jpg), com período "DD A DD/MM/AAAA" calculado pela semana cadastrada.
- ✅ RN-19: o cardápio é cadastrado para a **próxima semana**.
- ✅ RN-15: o site público mostra **só o cardápio do dia**.
- 🟡 RN-12: rascunho → publicado.

**Chatbot (WhatsApp Business)**
- ✅ RN-20/21: introdução + opções 1/2/3/4; textos editáveis pelo painel.
- ✅ RN-80: opção **4. Falar com atendente**: o bot pausa e avisa no painel.
- ✅ RN-82: o bot atende das **10h às 14h** (configurável).
- ✅ RN-81: **fora do horário o bot não atende**: só avisa o horário e não anota pedidos.
- ✅ RN-16: o cliente pede o cardápio pelo chat quando quiser.
- ✅ RN-27: **um envio por semana** do cardápio aos clientes com opt-in, num dia útil (padrão: segunda às 10h, configurável).
- 🟡 RN-29: o bot pausa na conversa quando a gerente responde pelo celular.

**Pedidos**
- ✅ RN-30/31: kanban Para fazer → Em preparação → Finalizado.
- ✅ RN-32/32a: impressão em **A4**, vários pedidos por folha separados por linha de corte; pedidos com entrega trazem endereço e todos os dados da entrega.
- ✅ RN-33: pedido registra o canal de origem (WhatsApp, site, balcão).
- ✅ RN-35: **horário limite desligado por padrão**; se ativado, sugestão de 13:00 (ver [onde alterar](docs/ESTUDO_DE_NEGOCIO.md#6-onde-alterar-configurações)).
- ✅ RN-39: marmitas **Pequena** e **Grande**; **preços editáveis** a qualquer momento no painel.
- ✅ RN-70/71/72: o cliente escolhe **até 2 carnes** (nos dois tamanhos); complementos vão por padrão; salada vai separada.
- ✅ RN-73: **observação** livre no pedido, impressa em destaque.
- ✅ RN-74: pode pedir para **qualquer dia útil da semana atual** (não para a semana seguinte).
- ✅ RN-75: **entrega** só na região perto de Pinhais, para pedidos até **11h30**.
- 🟡 RN-76: região = **lista de bairros**; o cliente escolhe o bairro no chat (detalhes na implementação).
- ✅ RN-77: **sem taxa de entrega** por enquanto, mas o sistema já prevê taxa por bairro.
- ✅ RN-78/79: pagamento **na retirada**, **na entrega** ou **Pix**; dados do Pix ficam só no `.env`.
- 🟡 RN-79b: conferência do Pix é **manual**; o pedido mostra "Pix – conferir pagamento".
- ❌ RN-38: não há aviso ao cliente quando a marmita fica pronta.

**Feedbacks**
- ✅ RN-40: Solicitações, Elogios e Reclamações em seções separadas.

**Usuários**
- ✅ RN-60/61: painel restrito; modelagem já prevê `CUSTOMER` e `STAFF`.
- ✅ RN-62: a **gerente** é a única usuária do painel, com **acesso total**.

## Onde alterar configurações

Regras que mudam com frequência ficam no painel, não no código. Tabela completa em [docs/ESTUDO_DE_NEGOCIO.md § 6](docs/ESTUDO_DE_NEGOCIO.md#6-onde-alterar-configurações).

| O quê | Onde (planejado) |
|-------|------------------|
| Horário limite de pedidos | Painel → Configurações → Pedidos · chave `orders.cutoff.*` · padrão em `src/server/settings/defaults.ts` |
| Dia/hora do envio do cardápio | Painel → Configurações → Chatbot · chave `broadcast.weekly.*` |
| Máximo de carnes por marmita | Painel → Configurações → Pedidos · chave `orders.maxMeatChoices` (padrão 2) |
| Entrega: horário limite, bairros e taxa | Painel → Configurações → Entrega · chave `delivery.cutoff.time` (padrão 11:30) + tabela `DeliveryArea` (taxa padrão 0) |
| Tamanhos e preços das marmitas | Painel → Cardápio → Tamanhos e preços |
| Seções, itens fixos, título e rodapé do cardápio | Painel → Cardápio → Modelo |
| Horário de funcionamento e de atendimento do bot | Painel → Configurações → Funcionamento / Chatbot · chaves `business.hours.*`, `bot.hours.*` |
| **Dados do Pix** | ⚠️ Fora do painel: variáveis `PIX_KEY` e `PIX_RECEIVER_NAME` no `.env` / Vercel (ADR-008) |

## Questões em aberto

Lista completa em [docs/ESTUDO_DE_NEGOCIO.md#5-questões-em-aberto](docs/ESTUDO_DE_NEGOCIO.md#5-questões-em-aberto). As que mais pesam:

- **Q-16**: detalhes da entrega (bairros, taxa), a rever na implementação.

## Documentação

| Documento | Conteúdo |
|-----------|----------|
| [docs/ESTUDO_DE_NEGOCIO.md](docs/ESTUDO_DE_NEGOCIO.md) | Contexto, atores, fluxos, regras (RN-XX), riscos e dúvidas (Q-XX) |
| [docs/PLANO_DO_PROJETO.md](docs/PLANO_DO_PROJETO.md) | Etapas de desenvolvimento com checklists |
| [docs/MODELAGEM_DADOS.md](docs/MODELAGEM_DADOS.md) | Modelo de dados (diagrama ER) |
| [docs/DECISOES.md](docs/DECISOES.md) | Decisões de arquitetura (ADRs) |

## Como contribuir

1. Crie uma branch a partir da `main`: `feat/cardapio-editor`, `fix/kanban-drag`...
2. Commits em [Conventional Commits](https://www.conventionalcommits.org/pt-br/): `feat:`, `fix:`, `docs:`...
3. **Toda regra de negócio nova ou alterada** deve ser registrada em `docs/ESTUDO_DE_NEGOCIO.md` **e** resumida neste README, na seção [Regras de negócio definidas](#regras-de-negócio-definidas).
4. Abra um Pull Request para a `main`.

### Rodando localmente

Pré-requisitos: **Node.js 22+** (ver `.nvmrc`) e **Docker** (para o banco local).

1. Instale as dependências (também gera o Prisma Client):

```bash
npm install
```

2. Crie o `.env` a partir do exemplo e preencha `AUTH_SECRET` e os dados `SEED_ADMIN_*` da gerente:

```bash
cp .env.example .env
```

3. Suba o banco, aplique as migrações e crie os dados iniciais:

```bash
npm run db:up
```

```bash
npm run db:migrate
```

```bash
npm run db:seed
```

4. Rode o site:

```bash
npm run dev
```

Site público: http://localhost:3000 · Painel: http://localhost:3000/admin (entre com o e-mail e a senha de `SEED_ADMIN_*`).

### Scripts

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Checagem de tipos (TypeScript) |
| `npm run format` / `format:check` | Formata / confere a formatação (Prettier; arquivos `.md` ficam de fora) |
| `npm test` / `test:watch` / `test:coverage` | Testes (Vitest) |
| `npm run db:up` | Sobe o PostgreSQL local (Docker) |
| `npm run db:migrate` | Cria/aplica migrações em desenvolvimento |
| `npm run db:deploy` | Aplica migrações em produção |
| `npm run db:seed` | Dados iniciais (pode rodar mais de uma vez) |
| `npm run db:generate` | Gera o Prisma Client |
| `npm run db:studio` | Abre o Prisma Studio para ver os dados |

Ao fazer commit, o **Husky** roda o lint e a formatação nos arquivos alterados e confere se a mensagem segue o **Conventional Commits** (`feat: ...`, `fix: ...`, `docs: ...`).
