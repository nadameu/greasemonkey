import { CustomError } from './try_catch';

let secoes: HTMLElement[] = [];
let botao: HTMLButtonElement;
const replacements = [
  [/^citacao2?$/, 'blockquote'],
  [/^titulo$/, 'h1'],
  [/^subtitulo$/, 'h2'],
  [/^destinatario/, 'address'],
] as const;

export function main() {
  const painel = document.getElementById('acoes-minuta-painel');
  if (painel === null) throw new CustomError('Painel não encontrado.');

  secoes = [
    ...document.querySelectorAll<HTMLElement>(
      'article > section[data-estilo_padrao="paragrafo"], article > section[data-estilo_padrao="titulo"]'
    ),
  ];
  if (secoes.length === 0) throw new CustomError('Texto não encontrado.');

  botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = 'Copiar conteúdo para GAIA';
  botao.addEventListener('click', onclick, false);

  painel.insertAdjacentElement('afterbegin', botao);

  window.addEventListener('beforeunload', onbeforeunload, false);
}

function onclick(evt: MouseEvent) {
  evt.preventDefault();
  const codigo = [];
  for (const secao of secoes) {
    const clone = secao.cloneNode(true) as HTMLElement;
    for (let child of [...clone.querySelectorAll('*')]) {
      if (child instanceof HTMLParagraphElement) {
        for (const [classNameRE, tag] of replacements) {
          if (classNameRE.test(child.className)) {
            child = replace_with(child, tag);
          }
        }
      }
      for (const { name } of [...child.attributes]) {
        child.removeAttribute(name);
        console.log(name, 'removed');
      }
    }
    codigo.push(clone.innerHTML);
  }
  navigator.clipboard.writeText(codigo.join('')).then(
    () => {
      window.alert('Copiado.');
    },
    err => {
      console.error(err);
      window.alert('Erro.');
    }
  );
}

function replace_with(source: Element, tag: string): HTMLElement {
  const replacement = document.createElement(tag);
  replacement.append(...source.childNodes);
  source.replaceWith(replacement);
  return replacement;
}

function onbeforeunload() {
  botao.removeEventListener('click', onclick, false);
  window.removeEventListener('beforeunload', onbeforeunload, false);
}
