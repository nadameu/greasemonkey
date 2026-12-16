// ==UserScript==
// @name         eproc-minutas-para-llm
// @name:pt-BR   eproc - extrair conteúdo de minuta para análise por LLM
// @namespace    http://nadameu.com.br
// @version      1.0.0
// @author       nadameu
// @description  Extrai o conteúdo da minuta (código HTML) de maneira simplificada, para análise por LLMs como Gemini.
// @match        https://eproc.jfpr.jus.br/eprocV2/controlador.php?acao=minuta/minuta_visualizacao/painel&id_minuta=*
// @match        https://eproc.jfrs.jus.br/eprocV2/controlador.php?acao=minuta/minuta_visualizacao/painel&id_minuta=*
// @match        https://eproc.jfsc.jus.br/eprocV2/controlador.php?acao=minuta/minuta_visualizacao/painel&id_minuta=*
// @match        https://eproc.trf4.jus.br/eproc2trf4/controlador.php?acao=minuta/minuta_visualizacao/painel&id_minuta=*
// @grant        GM_info
// ==/UserScript==

(function () {
  'use strict';
  var _GM_info = (() => (typeof GM_info != 'undefined' ? GM_info : void 0))();
  var CustomError = class extends Error {
    payload;
    constructor(message, payload = {}) {
      super(message);
      this.payload = payload;
    }
  };
  CustomError.prototype.name = 'CustomError';
  function lift_throwable(fn) {
    return (...args) => {
      try {
        fn(...args);
      } catch (err) {
        console.group(`<${_GM_info.script.name}>`);
        console.error(err);
        if (err instanceof CustomError) console.debug(err.payload);
        console.groupEnd();
      }
    };
  }
  function try_catch(fn) {
    return lift_throwable(fn)();
  }
  var secoes = [];
  var botao;
  var replacements = [
    [/^citacao2?$/, 'blockquote'],
    [/^titulo$/, 'h1'],
    [/^subtitulo$/, 'h2'],
    [/^destinatario/, 'address'],
  ];
  function main() {
    const painel = document.getElementById('acoes-minuta-painel');
    if (painel === null) throw new CustomError('Painel não encontrado.');
    secoes = [
      ...document.querySelectorAll(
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
  function onclick(evt) {
    evt.preventDefault();
    const codigo = [];
    for (const secao of secoes) {
      const clone = secao.cloneNode(true);
      for (let child of [...clone.querySelectorAll('*')]) {
        if (child instanceof HTMLParagraphElement) {
          for (const [classNameRE, tag] of replacements)
            if (classNameRE.test(child.className))
              child = replace_with(child, tag);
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
  function replace_with(source, tag) {
    const replacement = document.createElement(tag);
    replacement.append(...source.childNodes);
    source.replaceWith(replacement);
    return replacement;
  }
  function onbeforeunload() {
    botao.removeEventListener('click', onclick, false);
    window.removeEventListener('beforeunload', onbeforeunload, false);
  }
  try_catch(main);
})();
