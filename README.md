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

Siga a skill [Criar userscript](.agents/skills/create-userscript/SKILL.md), que
aponta para o modelo e para as convenções de nomenclatura.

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
