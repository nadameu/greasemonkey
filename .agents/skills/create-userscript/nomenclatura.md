# Nomenclatura de userscripts

## Nome do pacote e do arquivo

Userscripts novos usam um slug em minúsculas no formato:

`[nome-do-sistema]-[nome-da-funcionalidade]`

Separe as palavras por hífens. Use o mesmo slug no diretório do pacote, no
campo `name` do `package.json`, no script `format` e no arquivo distribuído
`*.user.js`.

Exemplos:

- `eproc-abrir-em-janelas`
- `sei-zoom-documentos`

## Nome em pt-br

O campo `gm_name` usa o nome do sistema seguido de `" - "` e uma descrição em
prosa:

- `eproc - abrir em janelas`
- `SEI - zoom documentos`

## Sistemas existentes

- `Achei!`
- `BNMP`
- `eproc`
- `GMail`
- `RENAJUD`
- `SEEU`
- `SEI`
- `SERH`

Preserve a grafia definida acima para o nome do sistema.

## Scripts antigos

Não renomeie scripts já publicados. Usuários instalados não devem precisar
mudar o local de download. Esta convenção se aplica a userscripts criados a
partir de agora.
