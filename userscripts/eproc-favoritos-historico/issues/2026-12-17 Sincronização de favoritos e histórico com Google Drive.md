---
status: open
type: feature
---

# Sincronização de favoritos e histórico com Google Drive

## Contexto

O userscript mantém favoritos e histórico localmente no IndexedDB. Atualmente,
os favoritos podem ser exportados e importados manualmente em JSON. Esta
funcionalidade adiciona sincronização automática entre navegadores/dispositivos
por meio da conta Google do usuário, mantendo o backup manual existente.

## Especificação acordada

### Conta e armazenamento

- O usuário escolhe quando vincular a conta Google.
- Usar a área de dados do aplicativo do Google Drive (`appDataFolder`), que não
  aparece como um arquivo comum na interface do Drive.
- Usar um aplicativo/projeto OAuth compartilhado entre os usuários do script.
  A configuração depende de um ID público de cliente OAuth; nenhum segredo de
  cliente deve ser incluído no userscript.
- Não adicionar criptografia além da proteção fornecida pela conta Google.
- Na primeira vinculação, mesclar os dados locais e remotos; não substituir
  silenciosamente um dos lados.
- Disponibilizar vínculo, estado da sincronização e desconexão no modal de
  Favoritos, junto às ações atuais de importar/exportar.
- Ao desconectar, perguntar se o usuário deseja manter ou apagar os dados
  remotos. A desconexão deve interromper a sincronização.

### Dados e mesclagem

- Toda sincronização, automática ou iniciada pelo usuário, abrange o estado
  completo: histórico, favoritos ativos e registros de favoritos removidos.
- Para cada processo, prevalece a ação mais recente sobre o favorito. Uma
  inclusão ou alteração posterior a uma remoção reativa o favorito.
- Registrar a data da remoção para propagar exclusões entre dispositivos.
  Manter esses marcadores por seis meses e então removê-los. É aceito que um
  dispositivo que sincronize somente depois desse prazo possa reintroduzir um
  favorito antigo.
- Para o histórico, manter o acesso mais recente de cada processo.
- Manter os 250 acessos mais recentes, além dos registros de todos os favoritos
  ativos. A regra se aplica tanto localmente quanto no Drive; favoritos ativos
  não são removidos automaticamente.

### Agendamento e retries

- Verificar a sincronização automática a cada execução do userscript e
  sincronizar quando tiverem passado 90 minutos desde a última sincronização.
  Não depender de um serviço de fundo quando não houver execução do script.
- Ao incluir, alterar ou excluir um favorito, iniciar imediatamente uma
  sincronização do estado completo.
- Em falhas, permitir nova tentativa após 45 minutos, na próxima execução do
  userscript. As tentativas automáticas não devem interromper a navegação.
- Oferecer também uma ação para tentar sincronizar imediatamente.

### Interação e avisos

- Durante a sincronização iniciada por inclusão, alteração ou exclusão de
  favorito, manter aberto o modal de edição e mostrar um indicador de
  progresso. Aguardar até cinco segundos.
- Se não houver sucesso nesse prazo, exigir que o usuário reconheça o aviso;
  manter a alteração salva localmente e pendente para retry.
- Só apresentar avisos de falha quando o usuário interagir com o script
  (consulta, inclusão, alteração ou exclusão).
- Em uma consulta, se a última tentativa tiver falhado, informar no modal a
  falha e o horário previsto para a próxima tentativa. Oferecer botão para
  tentar imediatamente e não exigir confirmação, exceto quando o limite de
  falhas abaixo tiver sido atingido.
- Após três tentativas malsucedidas, exigir ciência na próxima interação,
  inclusive em uma consulta.
- Ao reconhecer esse aviso, registrar o horário da ciência. Remover esse
  registro após sincronização bem-sucedida ou após 12 horas; se ainda houver
  falha após a expiração, exigir nova ciência na próxima interação.

## Critérios de aceite

- Vincular uma conta mescla os dados locais e remotos segundo as regras acima.
- Alterações de favoritos são persistidas localmente e sincronizadas
  imediatamente; o modal não pode ser fechado antes de sucesso ou do timeout
  com reconhecimento do aviso.
- Sincronizações periódicas e retries transferem o estado completo e respeitam
  os intervalos e limites definidos.
- Falhas são comunicadas somente durante interação e respeitam as regras de
  tentativa imediata, contagem, ciência e expiração.
- Desconectar interrompe a sincronização e permite escolher se os dados
  remotos serão apagados ou mantidos.
- Importação e exportação manual de favoritos continuam disponíveis.

## Tickets relacionados e dependências

As entregas foram divididas em fatias verticais, cada uma com interface,
lógica/persistência e verificação próprias:

1. [Conexão Google e acesso ao Drive](<./2026-12-17 01 Conexão Google e acesso ao Drive.md>)
2. [Mesclagem e sincronização do estado completo](<./2026-12-17 02 Mesclagem e sincronização do estado completo.md>)
3. [Sincronização imediata de alterações de favoritos](<./2026-12-17 03 Sincronização imediata de alterações de favoritos.md>)
4. [Agendamento, retries e avisos de falha](<./2026-12-17 04 Agendamento, retries e avisos de falha.md>)
5. [Desconexão e gestão dos dados remotos](<./2026-12-17 05 Desconexão e gestão dos dados remotos.md>)
