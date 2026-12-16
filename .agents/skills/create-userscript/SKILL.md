---
name: create-userscript
description: Cria ou adapta um userscript no workspace pnpm a partir do modelo oficial.
---

# Criar userscript

Consulte [`nomenclatura.md`](nomenclatura.md) antes de definir o nome do pacote,
o nome do arquivo distribuído e o valor de `gm_name`.

1. Copie `docs/templates/new-userscript/` para
   `userscripts/<slug>/`.
2. Atualize `package.json`: nome, `gm_name`, versão, descrição e scripts.
3. Ajuste `src/index.ts`, `vite.config.ts` e os metadados `userscript`.
4. Use `@nadameu/esbuild-target` e `vite-plugin-monkey` conforme os pacotes
   existentes.
5. Mantenha `build.outDir` apontando para `../..`.
6. Execute `pnpm --filter <slug> build` e um teste adequado.
