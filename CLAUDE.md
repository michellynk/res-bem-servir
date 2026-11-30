# Instruções para assistentes de IA

- Idioma do projeto e da documentação: **português (Brasil)**.
- Na documentação e no sistema, a usuária do painel é sempre chamada de **gerente** (nunca por parentesco ou nome pessoal).
- Antes de implementar, leia `docs/ESTUDO_DE_NEGOCIO.md` e `docs/PLANO_DO_PROJETO.md`.
- **Sempre que uma regra de negócio for definida ou alterada:**
  1. registre/atualize em `docs/ESTUDO_DE_NEGOCIO.md` (código `RN-XX`, status, e uma linha no histórico de alterações);
  2. resuma no `README.md`, seção "Regras de negócio definidas";
  3. se responder uma questão `Q-XX`, mova-a das questões em aberto para a regra correspondente.
- Decisões técnicas novas vão em `docs/DECISOES.md` como novo ADR.
- Mudanças no banco: atualize `docs/MODELAGEM_DADOS.md` junto com o `schema.prisma`.
- Ao concluir itens do plano, marque o checklist em `docs/PLANO_DO_PROJETO.md`.
- A **impressão do cardápio** segue o exemplo em `docs/referencias/cardapio-exemplo.jpg`.
- Valores que podem mudar (horário limite, envios, preços) ficam em `Setting` com padrão em `src/server/settings/defaults.ts`. Mantenha a tabela "Onde alterar configurações" (estudo §6 e README) em dia.
- Regras de negócio ficam em `src/server/` (testáveis), não em componentes React. Cada regra tem teste ao lado (`*.test.ts`) e cita o código `RN-XX`.
- Ao adicionar componentes do shadcn/ui, confira se o `cn` é importado de `@/lib/utils` (o CLI já tentou importar de um pacote npm chamado `cn`).
- Páginas e ações do painel sempre chamam `requirePanelUser()` (`src/server/auth/session.ts`); o `src/proxy.ts` não basta.
- O projeto usa **Next.js 16**: antes de escrever código do Next, consulte `AGENTS.md` e `node_modules/next/dist/docs/`.
- Antes de commitar, rode: `npm run format:check && npm run lint && npm run typecheck && npm test`.
- Commits seguem o Conventional Commits, em português (ex.: `feat: editor do cardápio`).
