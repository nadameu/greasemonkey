---
name: build-userscript
description: Verifica, compila, testa e valida um userscript do repositório.
---

# Build e validação

1. Identifique o pacote em `userscripts/<slug>/` e leia seus scripts.
2. Execute `pnpm --filter <slug> type-check` se houver.
3. Execute `pnpm --filter <slug> test` se houver testes.
4. Execute `pnpm --filter <slug> build`.
5. Confirme que o arquivo distribuído configurado pelo pacote foi gerado ou
   atualizado na raiz.
6. Preserve dependências e mudanças geradas que sejam parte da alteração.
