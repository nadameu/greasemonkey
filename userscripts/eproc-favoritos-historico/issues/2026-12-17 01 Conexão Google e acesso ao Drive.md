---
status: closed
type: feature
---

# Conexão Google e acesso ao Drive

## Contexto

Preparar a autorização da conta Google e o acesso ao armazenamento privado do
userscript no Google Drive, sem incluir segredo OAuth no código distribuído.
Esta entrega estabelece a conexão que será usada pelas operações de
sincronização dos tickets relacionados.

## Especificação original

Este ticket deriva da
[especificação de sincronização com Google Drive](<./2026-12-17 Sincronização de favoritos e histórico com Google Drive.md>).

## Escopo

- Implementar o fluxo explícito de vinculação da conta, com consentimento do
  usuário e uso de um ID público de cliente OAuth configurável.
- Acessar somente a área `appDataFolder` necessária à aplicação.
- Exibir no modal de Favoritos se a conta está vinculada e permitir iniciar a
  vinculação ou renovar a autorização quando necessário.
- Isolar autorização e operações de leitura/escrita do Drive atrás de uma
  dependência que possa ser substituída por um adaptador simulado nos testes.
- Não implementar a reconciliação dos dados locais e remotos; ela pertence ao
  ticket de mesclagem.

## Dependências

- Nenhuma. Este é o ticket base para as demais operações com a conta e o Drive.
- É necessário provisionar/configurar um ID público de cliente OAuth para o
  aplicativo compartilhado. Não adicionar segredo de cliente ao userscript.

## Critérios de aceite

- O usuário pode iniciar a vinculação a partir do modal de Favoritos e vê o
  estado conectado ou uma falha de autorização compreensível.
- Após autorização, a camada de Drive consegue localizar e ler/escrever um
  recurso de teste em `appDataFolder`; não solicita acesso geral aos arquivos
  do Drive.
- Revogação ou autorização indisponível é reportada como falha, sem indicar
  conexão bem-sucedida nem impedir o uso local do userscript.
- Não há segredo OAuth nos artefatos distribuídos.
- Importação e exportação manual de favoritos permanecem disponíveis.

## Verificação autônoma

- Testes da camada de autorização/Drive com adaptadores simulados cobrindo
  sucesso, cancelamento e falha.
- Teste de interface verificando os estados de conta não vinculada, vinculada
  e autorização com falha.
- Verificação do build do pacote e inspeção do userscript gerado para confirmar
  que nenhum segredo foi incluído.
