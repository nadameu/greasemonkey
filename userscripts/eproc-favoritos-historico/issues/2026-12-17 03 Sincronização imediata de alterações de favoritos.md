---
status: open
type: feature
---

# Sincronização imediata de alterações de favoritos

## Contexto

Inclusões, edições e remoções de favoritos devem ser enviadas ao Drive assim
que ocorrerem. A alteração precisa continuar utilizável localmente mesmo se a
rede ou o serviço não responderem.

## Especificação original

Este ticket deriva da
[especificação de sincronização com Google Drive](<./2026-12-17 Sincronização de favoritos e histórico com Google Drive.md>).

## Escopo

- Disparar a sincronização do estado completo após inclusão, edição ou remoção
  de um favorito.
- Manter aberto o modal de edição durante a operação e apresentar indicador
  de progresso.
- Aguardar até cinco segundos pela conclusão. Se não houver sucesso nesse
  prazo, manter a alteração salva localmente e pendente para retry, e exigir
  que o usuário reconheça o aviso antes de fechar o modal.
- Integrar o resultado com o estado de tentativas e falhas usado pelo
  agendamento do ticket relacionado.

## Dependências

- Bloqueado pelo ticket
  [02 — Mesclagem e sincronização do estado completo](<./2026-12-17 02 Mesclagem e sincronização do estado completo.md>).

## Critérios de aceite

- Cada inclusão, edição ou remoção dispara uma sincronização do estado
  completo, sem exigir recarregamento da página.
- O modal permanece aberto e mostra progresso enquanto a sincronização está
  pendente.
- Se a sincronização concluir em até cinco segundos, o fluxo prossegue sem
  aviso de timeout.
- Se não concluir nesse prazo, a alteração permanece persistida localmente e
  marcada para retry; o modal só pode ser fechado depois que o usuário
  reconhecer o aviso.
- A falha não é apresentada como sincronização concluída com sucesso.

## Verificação autônoma

- Testes do fluxo de inclusão, edição e remoção com sincronização simulada,
  verificando que cada ação dispara uma única operação completa.
- Testes com conclusão antes e depois do limite de cinco segundos, incluindo
  persistência local e estado pendente para retry.
- Teste de interface verificando indicador, aviso com reconhecimento
  obrigatório e bloqueio do fechamento até sucesso ou reconhecimento.
