---
status: open
type: feature
---

# Desconexão e gestão dos dados remotos

## Contexto

O usuário deve poder interromper a sincronização e decidir se os dados
mantidos em `appDataFolder` serão apagados ou preservados para uso futuro.

## Especificação original

Este ticket deriva da
[especificação de sincronização com Google Drive](<./2026-12-17 Sincronização de favoritos e histórico com Google Drive.md>).

## Escopo

- Disponibilizar a ação de desconexão no modal de Favoritos e confirmar a
  escolha do usuário entre manter e apagar os dados remotos.
- Interromper as sincronizações automáticas, retries e tentativas manuais
  associadas à conta desconectada.
- Se o usuário optar por apagar, remover o estado remoto da aplicação no
  Drive; se optar por manter, não alterar os dados remotos.
- Manter os dados locais e o fluxo de importação/exportação manual.

## Dependências

- Dependência atendida pelo ticket
  [01 — Conexão Google e acesso ao Drive](<./2026-12-17 01 Conexão Google e acesso ao Drive.md>).

## Critérios de aceite

- A desconexão apresenta opções explícitas para manter ou apagar os dados
  remotos.
- Manter encerra a vinculação e impede novas operações sem remover o estado
  remoto.
- Apagar remove os dados da aplicação do Drive e encerra a vinculação.
- Depois da desconexão, nenhum agendamento, retry ou ação manual inicia uma
  sincronização para a conta desconectada.
- A desconexão não apaga os dados locais nem remove importação/exportação
  manual.

## Verificação autônoma

- Testes com adaptador de Drive simulado verificando chamadas de remoção ou
  preservação para cada escolha e falhas de remoção.
- Testes do estado de conexão e do bloqueio de sincronização após desconectar,
  incluindo tarefas agendadas previamente.
- Teste de interface da confirmação, das duas opções e do estado desconectado.
