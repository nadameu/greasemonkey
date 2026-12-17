---
status: open
type: feature
---

# Mesclagem e sincronização do estado completo

## Contexto

Depois que a conta estiver vinculada, o userscript precisa sincronizar todo o
estado relevante de favoritos e histórico, inclusive na primeira vinculação,
sem sobrescrever silenciosamente os dados de nenhum dos lados.

## Especificação original

Este ticket deriva da
[especificação de sincronização com Google Drive](<./2026-12-17 Sincronização de favoritos e histórico com Google Drive.md>).

## Escopo

- Persistir e sincronizar o estado completo: histórico, favoritos ativos e
  marcadores de favoritos removidos.
- Na primeira sincronização, mesclar os estados local e remoto.
- Para cada processo, aplicar a ação mais recente sobre o favorito. Uma
  inclusão ou edição posterior à remoção reativa o favorito.
- Registrar a data de remoção e manter marcadores por seis meses; remover os
  marcadores expirados. Um dispositivo que retorne após esse prazo pode
  reintroduzir um favorito antigo.
- Manter o acesso mais recente de cada processo e limitar o histórico aos 250
  acessos mais recentes, preservando todos os favoritos ativos. Aplicar os
  limites tanto localmente quanto no Drive.
- Disponibilizar no modal de Favoritos uma ação para sincronizar imediatamente
  e informar o resultado da operação.
- Preservar as operações existentes de importação e exportação manual.

## Dependências

- Dependência atendida pelo ticket
  [01 — Conexão Google e acesso ao Drive](<./2026-12-17 01 Conexão Google e acesso ao Drive.md>).

## Critérios de aceite

- A primeira sincronização combina os dados locais e remotos sem descartar um
  lado silenciosamente.
- Uma remoção é propagada como marcador; uma ação mais recente de inclusão ou
  edição reativa o favorito.
- Marcadores com mais de seis meses são removidos, sem afetar os favoritos
  ativos.
- São preservados os 250 acessos mais recentes e todos os favoritos ativos,
  localmente e no Drive.
- A ação manual inicia a sincronização do estado completo e apresenta sucesso
  ou falha sem deixar a interface em estado de sucesso falso.

## Verificação autônoma

- Testes de merge com cenários locais/remotos divergentes, remoção seguida de
  reativação e expiração de marcadores, usando relógio e Drive simulados.
- Testes dos limites do histórico, inclusive favoritos ativos fora dos 250
  acessos mais recentes.
- Teste de interface da ação manual e de seus estados de carregamento, sucesso
  e falha, usando o serviço de sincronização simulado.
