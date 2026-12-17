---
status: open
type: feature
---

# Agendamento, retries e avisos de falha

## Contexto

A sincronização automática deve acontecer somente quando o userscript é
executado. Falhas precisam ser retentáveis sem interromper a navegação e os
avisos devem respeitar a interação do usuário, a contagem de falhas e o prazo
de ciência.

## Especificação original

Este ticket deriva da
[especificação de sincronização com Google Drive](<./2026-12-17 Sincronização de favoritos e histórico com Google Drive.md>).

## Escopo

- Em cada execução do userscript, sincronizar automaticamente quando tiverem
  passado 90 minutos desde a última sincronização bem-sucedida.
- Após falha, permitir retry depois de 45 minutos, na próxima execução do
  userscript. Tentativas automáticas não devem interromper a navegação.
- Oferecer tentativa imediata pela interface, sem confirmação enquanto não
  houver três tentativas malsucedidas.
- Apresentar avisos somente durante interação com o script: consulta,
  inclusão, edição ou remoção de favorito.
- Em consulta após falha, informar a falha e o horário previsto para a próxima
  tentativa, e oferecer ação de sincronizar imediatamente.
- Após três falhas, exigir ciência na próxima interação, inclusive em consulta.
  Registrar o horário da ciência; limpar o registro após sucesso ou 12 horas.
  Se ainda houver falha depois da expiração, exigir nova ciência na próxima
  interação.

## Dependências

- Bloqueado pelo ticket
  [02 — Mesclagem e sincronização do estado completo](<./2026-12-17 02 Mesclagem e sincronização do estado completo.md>).
- Bloqueado pelo ticket
  [03 — Sincronização imediata de alterações de favoritos](<./2026-12-17 03 Sincronização imediata de alterações de favoritos.md>),
  que estabelece os estados de falha das operações iniciadas por mudanças de
  favoritos.

## Critérios de aceite

- A sincronização periódica respeita o intervalo de 90 minutos e não depende
  de serviço de fundo quando não há execução do userscript.
- Uma falha agenda retry para pelo menos 45 minutos depois e a tentativa
  ocorre somente em execução subsequente do userscript.
- Falhas automáticas não bloqueiam a navegação nem geram avisos fora de uma
  interação do usuário.
- A consulta mostra horário previsto e ação de tentativa imediata; antes de
  três falhas essa ação não pede confirmação.
- Na terceira falha, a próxima interação exige ciência. O registro é removido
  após sucesso ou após 12 horas; uma falha ainda existente após expiração
  exige nova ciência.

## Verificação autônoma

- Testes com relógio e executor simulados para intervalos de 90 minutos,
  retries de 45 minutos, execução do script e expiração de 12 horas.
- Testes de interface cobrindo consulta, interação após menos de três falhas,
  interação após três falhas, tentativa imediata e reconhecimento repetido.
- Testes que confirmem que a tentativa automática não bloqueia a navegação e
  que nenhum aviso aparece sem interação do usuário.
