# Plano do Projeto — RBS Refeições Bem Servir

> Plano incremental. Cada etapa entrega algo **utilizável** e é validada com a gerente antes de seguir.
> Regras de negócio: [ESTUDO_DE_NEGOCIO.md](./ESTUDO_DE_NEGOCIO.md) · Dados: [MODELAGEM_DADOS.md](./MODELAGEM_DADOS.md) · Decisões técnicas: [DECISOES.md](./DECISOES.md)

## Visão geral

```
Etapa 0  Fundação ─────────────┐
Etapa 1  Banco + Autenticação ─┤
Etapa 2  Cardápio (admin) ─────┤──► MVP interno: ela já monta e imprime o cardápio
Etapa 3  Site público ─────────┤
Etapa 4  Pedidos + Kanban ─────┤──► pedidos lançados manualmente já organizados
Etapa 5  Feedbacks ────────────┤
Etapa 6  Chatbot WhatsApp ─────┤──► automação completa (cardápio → bot → pedidos)
Etapa 7  Envio do cardápio ────┤
Etapa 8  Deploy e operação ────┘
Futuro   Pedido pelo site / clientes com login
```

> A ordem põe o **cardápio** primeiro porque o bot e o site dependem dele, e o **WhatsApp** depois porque a aprovação da Meta leva dias. **O cadastro na Meta deve começar já na Etapa 2**, em paralelo.

---

## Etapa 0 — Fundação do projeto
- [x] Criar app Next.js + TypeScript (App Router, `src/`): Next.js 16, React 19
- [x] Tailwind CSS 4 + base do shadcn/ui (`components.json`, `cn()`, tokens de cor). Os componentes serão adicionados conforme a necessidade, a partir da Etapa 1
- [x] ESLint, Prettier, Husky + lint-staged, Conventional Commits (commitlint)
- [x] Estrutura de pastas (ver README e `src/server/README.md`)
- [x] `.env.example`, `docker-compose.yml` com PostgreSQL 17 local
- [x] GitHub Actions: formatação + lint + typecheck + testes + build
- [x] Vitest configurado, com o primeiro módulo de domínio testado (`src/server/menu/week-period.ts`: RN-10, RN-18, RN-19)
- **Entrega:** ✅ projeto rodando localmente com página "em construção" (concluída em 2026-11-24).

## Etapa 1 — Banco de dados e autenticação
- [x] Validar a [modelagem](./MODELAGEM_DADOS.md)
- [x] `schema.prisma` + primeira migração (`prisma/migrations/…_inicial`), Prisma 7
- [x] Seed (idempotente): usuária gerente (`ADMIN`), modelo do cardápio atual (Carnes/Complementos/Saladas + itens fixos), tamanhos Pequena/Grande, feriados nacionais do ano atual e do seguinte
- [x] Feriados nacionais calculados localmente, com testes (`src/server/calendar/holidays.ts`, ADR-009)
- [x] Módulo de configurações (`Setting` + valores padrão e validação em `src/server/settings/defaults.ts`, com testes)
- [x] Login com **Better Auth** (e-mail/senha, cadastro público desligado); `src/proxy.ts` protegendo `/admin` + verificação no servidor (`requirePanelUser`); acesso total para `ADMIN` (RN-62, ADR-004)
- [x] `src/lib/env.ts` validando as variáveis de ambiente (Pix e WhatsApp opcionais até a Etapa 6) e `.env.example` atualizado (ADR-008)
- [x] Layout base do painel (menu lateral: Início, Cardápio, Pedidos, Feedbacks, Chatbot, Configurações), responsivo
- [x] CI com PostgreSQL: aplica as migrações e roda o seed duas vezes
- **Entrega:** ✅ a gerente faz login e vê o painel (concluída em 2026-11-30).

## Etapa 2 — Gestão do cardápio
- [ ] Editor do **modelo** do cardápio: seções (criar, renomear, reordenar), itens fixos, título e rodapé (RN-11)
- [ ] "Nova semana": sugere a próxima semana (RN-19), calcula o período do cabeçalho (RN-18) e gera seg–sex a partir do modelo ou copiando a semana anterior
- [ ] Marcação automática de feriados; marcar/desmarcar dia fechado
- [ ] Editor do cardápio por dia, inclusive dos itens pré-preenchidos (rascunho → publicar)
- [ ] Gestão de feriados (lista + cadastro manual)
- [ ] **Impressão do cardápio** no layout do [exemplo](./referencias/cardapio-exemplo.jpg), 1 página A4 (RN-14, RN-18). ✅ Exemplo recebido.
- [ ] Tela de tamanhos e **preços editáveis** a qualquer momento (RN-39)
- [ ] 🔔 Em paralelo: criar conta Meta Business (Business Manager), verificar a empresa e conferir os requisitos de **coexistência** para o número atual do WhatsApp Business (ADR-003)
- **Entrega:** ela monta, publica e imprime o cardápio da semana pelo sistema.

## Etapa 3 — Site público
- [ ] Página inicial com o **cardápio do dia** (só o dia, RN-15)
- [ ] Aviso de dia fechado + próximo dia de funcionamento
- [ ] Informações: endereço, horário, botão "Pedir pelo WhatsApp"
- [ ] Responsivo (a maioria dos acessos será pelo celular), SEO básico, Open Graph
- **Entrega:** link público para divulgar.

## Etapa 4 — Pedidos e kanban
- [ ] Domínio de pedidos (criar, mudar status, cancelar) com testes
- [ ] **Kanban**: Para fazer → Em preparação → Finalizado (arrastar e soltar)
- [ ] Filtro por dia, contadores por coluna, atualização automática
- [ ] Lançamento manual de pedido (canal `BALCAO`), útil antes do bot ficar pronto
- [ ] Pedido com dia (dia útil da semana atual, RN-74), tamanho, até 2 carnes (RN-70) e observação (RN-73)
- [ ] Horário limite configurável, desligado por padrão, sugestão 13:00 (RN-35)
- [ ] Entrega: cadastro de bairros atendidos, limite de 11h30, taxa prevista (zerada) (RN-75 a RN-77). ⚠️ Rever a Q-16 com a gerente antes de implementar
- [ ] Forma de pagamento no pedido: retirada, entrega ou Pix (RN-78); selo "Pix – conferir pagamento" e marcação de conferido (RN-79b)
- [ ] **Impressão de pedidos em A4**, vários por folha com linha de corte, observação em destaque e dados completos de entrega (RN-32, RN-32a)
- **Entrega:** produção do dia organizada no kanban.

## Etapa 5 — Solicitações, elogios e reclamações
- [ ] Aba com três seções separadas: Solicitações · Elogios · Reclamações
- [ ] Status (novo/lido/resolvido) e anotação interna
- [ ] Indicador de "novos" no menu do painel
- **Entrega:** feedbacks centralizados.

## Etapa 6 — Chatbot WhatsApp
- [ ] Conectar o número atual em **coexistência** (Embedded Signup) e configurar o webhook
- [ ] Webhook (verificação + recebimento), validação de assinatura, idempotência
- [ ] Tratar ecos de mensagens enviadas pelo app e **pausar o bot** na conversa (RN-29)
- [ ] Máquina de estados: boas-vindas → menu (1, 2, 3) → subfluxos
- [ ] 1: cardápio publicado do banco
- [ ] 2: fluxo de pedido completo (dia → tamanho → carnes → quantidade → observação → retirada/entrega) → cria `Order` no kanban
- [ ] 3: tipo + mensagem → cria `Feedback`
- [ ] **Configuração dos textos do bot** no painel (+ pré-visualização da conversa)
- [ ] Opção 4 "Falar com atendente" + aviso de "aguardando atendimento" no painel (RN-80)
- [ ] Horário de atendimento do bot (padrão 10h–14h): fora dele, só aviso e nenhum pedido (RN-81, RN-82)
- [ ] Pix: mostrar chave e recebedor do `.env` quando o cliente escolher Pix (RN-79)
- [ ] Histórico de conversas no painel (consulta)
- [ ] Testes automatizados de cada fluxo da conversa
- **Entrega:** atendimento automatizado no número do restaurante.

## Etapa 7 — Envio semanal do cardápio (RN-27)
- [ ] Lista de clientes com opt-in (e opção de sair: "SAIR")
- [ ] Template de marketing aprovado na Meta
- [ ] **Um envio por semana** agendado num dia útil (padrão: segunda de manhã, configurável) + envio manual pelo painel
- [ ] Botão "Enviar cardápio da semana" com confirmação e estimativa de custo
- [ ] Relatório de envio (enviados, falhas)
- **Entrega:** fim do envio manual.

## Etapa 8 — Deploy e operação
- [ ] Deploy Vercel + banco gerenciado + domínio
- [ ] Backups do banco, monitoramento de erros (Sentry)
- [ ] Manual de uso para a gerente (com prints)
- **Entrega:** sistema em produção.

## Futuro
- Login de clientes (OTP por WhatsApp), pedido pelo site, histórico de pedidos
- Perfil `STAFF` (cozinha só vê o kanban)
- Pagamento via Pix, relatórios (pratos mais pedidos, faturamento)
- Avisar o cliente quando a marmita estiver pronta
