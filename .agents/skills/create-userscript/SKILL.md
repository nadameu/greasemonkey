---
name: create-userscript
description: Cria ou adapta um userscript no workspace pnpm a partir do modelo oficial.
---

# Criar userscript

1. Copie `docs/templates/new-userscript/` para
   `userscripts/<slug>/`.
2. Use o slug `[nome-do-sistema]-[nome-da-funcionalidade]` em minúsculas e com
   hífens. Exemplos: `eproc-abrir-em-janelas` e `sei-zoom-documentos`.
3. Use o mesmo slug em `package.json`, no diretório, no script `format` e no
   nome final `*.user.js`.
4. Defina `gm_name` em pt-br com o nome do sistema e uma descrição em prosa,
   separados por `" - "`. Exemplos: `eproc - abrir em janelas` e
   `SEI - zoom documentos`.
5. Preserve a grafia dos sistemas existentes: `eproc`, `SEI`, `SEEU`,
   `RENAJUD`, `BNMP`, `Achei!` e `SERH`.
6. Não renomeie scripts antigos já publicados. A convenção vale para scripts
   criados a partir de agora.
7. Atualize `package.json`: nome, `gm_name`, versão, descrição e scripts.
8. Ajuste `src/index.ts`, `vite.config.ts` e os metadados `userscript`.
9. Use `@nadameu/esbuild-target` e `vite-plugin-monkey` conforme os pacotes
   existentes.
10. Mantenha `build.outDir` apontando para `../..`.
11. Execute `pnpm --filter <slug> build` e um teste adequado.
