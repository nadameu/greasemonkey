# AGENTS.md

## Escopo

Este repositório contém userscripts TypeScript distribuídos pela raiz como
arquivos `*.user.js`. Alterações devem preservar a estrutura de workspace
pnpm e o fluxo de build por pacote.

## Comandos

Instale dependências com `pnpm install`.

- Dependências: `pnpm install`
- Build de um pacote: `pnpm --filter <nome> build`
- Testes de um pacote: `pnpm --filter <nome> test`
- Teste com cobertura: `pnpm --filter <nome> test:coverage`
- Verificação de tipos: `pnpm --filter <nome> type-check`
- Formatação: `pnpm format`

Antes de concluir uma alteração, execute o menor conjunto de testes e o build
que cobrem o pacote afetado.

## Organização

- Trabalhe preferencialmente dentro de `userscripts/<nome>/`.
- Não edite diretamente um `*.user.js` gerado, exceto para revisão pontual ou
  necessidade explícita de alteração manual.
- Configure a saída de build em `../..` para gerar o arquivo distribuível na
  raiz.
- Pacotes compartilhados ficam em `lib/` e são referenciados pelo workspace.
- O modelo de novo userscript está em
  `docs/templates/new-userscript/package-name/`.

## Alterações

- Faça mudanças cirúrgicas e preserve as interfaces existentes.
- Mantenha metadados Greasemonkey, regras `match`, namespaces e versões
  corretos ao modificar configurações.
- Não remova testes, snapshots ou artefatos gerados sem necessidade.
- Não altere `pnpm-lock.yaml` manualmente.
- Preserve diferenças já presentes no diretório de trabalho e não reverte
  mudanças alheias.
- Use o formato e a configuração existentes em `.prettierrc`,
  `.editorconfig` e `tsconfig*.json`.

## Testes

Identifique o package.json do userscript afetado e use seus scripts.
Quando não houver script específico, use `pnpm --filter <nome> type-check`,
`pnpm --filter <nome> test` e `pnpm --filter <nome> build`, quando aplicáveis.

## Habilidades recomendadas

Habilidades reutilizáveis podem ser mantidas em `.agents/skills/<nome>/`.
Consulte os exemplos sugeridos deste repositório antes de criar ou ajustar
habilidades:

- `create-userscript`
- `build-userscript`
