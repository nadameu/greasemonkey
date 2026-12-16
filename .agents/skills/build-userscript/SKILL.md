---
name: build-userscript
description: Verifica, compila, testa e valida um userscript do repositório.
---

# Build e validação

1. Identifique o pacote em `userscripts/<slug>/` e leia seus scripts.
2. Para um pacote novo, confirme que o slug é
   `[nome-do-sistema]-[nome-da-funcionalidade]`, em minúsculas e com hífens.
3. Confirme que `gm_name` combina o nome do sistema com a descrição em pt-br,
   separados por `" - "`, por exemplo `SEI - zoom documentos`. Não aplique essa
   convenção para renomear scripts antigos já publicados.
4. Execute `pnpm --filter <slug> type-check` se houver.
5. Execute `pnpm --filter <slug> test` se houver testes.
6. Execute `pnpm --filter <slug> build`.
7. Confirme que o arquivo `<slug>.user.js` foi gerado ou atualizado na raiz.
8. Preserve dependências e mudanças geradas que sejam parte da alteração.
