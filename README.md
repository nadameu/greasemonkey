# Greasemonkey

Coleção de userscripts para sistemas processuais e administrativos de tribunais
brasileiros. Os scripts são desenvolvidos em TypeScript/Vite e publicados como
arquivos `*.user.js` na raiz deste repositório.

## Estrutura

- `userscripts/<nome>/`: código-fonte, configuração e testes de cada userscript.
- `<nome>.user.js`: arquivo distribuível gerado para o usuário instalar no
  navegador.
- `lib/`: pacotes internos compartilhados pelo workspace.
- `docs/templates/new-userscript/`: modelo para criar um novo userscript.
- `.agents/skills/`: habilidades operacionais recomendadas para agentes de IA.

## Pré-requisitos

- Node.js compatível com o projeto.
- pnpm na versão declarada em `package.json`.

Instale as dependências na raiz:

```sh
pnpm install
```

## Desenvolvimento

Os pacotes em `userscripts/` são executados pelo pnpm. Para desenvolver um
userscript específico:

```sh
pnpm --filter <nome> dev
pnpm --filter <nome> build
pnpm --filter <nome> test
```

Comandos disponíveis em cada pacote, conforme a configuração:

- `dev`: inicia observação e preview.
- `build`: verifica tipos, compila e formata o arquivo distribuível.
- `compile`: gera o userscript na raiz do repositório.
- `test`: executa os testes com Vitest.
- `test:coverage`: gera cobertura de testes.
- `type-check`: verifica os tipos TypeScript.
- `watch`: recompila continuamente.

Para executar todos os builds do workspace:

```sh
pnpm -r build
```

## Criar um userscript

Copie o modelo em [`docs/templates/new-userscript/`](docs/templates/new-userscript/)
para `userscripts/<slug>/`, ajuste `package.json`, a entrada em `src/index.ts`
e o bloco `userscript` do Vite.

O nome de um userscript novo deve ser um slug em minúsculas no formato
`[nome-do-sistema]-[nome-da-funcionalidade]`, com palavras separadas por
hífens. Use também esse mesmo slug no nome do diretório, do pacote e do arquivo
distribuído. Exemplos:

- `eproc-abrir-em-janelas`
- `sei-zoom-documentos`

O nome em pt-br usado pelos metadados Greasemonkey (`gm_name`) deve combinar o
nome do sistema com uma descrição em prosa, separados por `" - "`:

- `eproc - abrir em janelas`
- `SEI - zoom documentos`

Preserve a grafia do nome do sistema. Sistemas existentes:
`eproc`, `SEI`, `SEEU`, `RENAJUD`, `BNMP`, `Achei!` e `SERH`.

Não renomeie scripts antigos já publicados: usuários instalados não precisam
mudar o local de download. A convenção se aplica a userscripts criados a partir
de agora.

O arquivo final continua sendo criado na raiz, por convenção de
`build.outDir: '../..'` e `emptyOutDir: false`.

## Convenções

- Use TypeScript para o código novo.
- Preserve os metadados Greasemonkey (`name`, `namespace`, `match`) na
  configuração de cada userscript.
- Mantenha dependências específicas dentro do pacote correspondente.
- Use os pacotes em `lib/` para código compartilhado genuíno.
- Formate os arquivos com o Prettier configurado pelo repositório.
- Execute a menor suíte de testes que cubra a alteração e faça o build do
  pacote afetado antes de finalizar.

## Instalação

Instale um arquivo `*.user.js` gerado neste repositório em um gerenciador de
userscripts compatível, como o Greasemonkey ou o Tampermonkey.
