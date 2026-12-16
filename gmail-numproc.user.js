// ==UserScript==
// @name         gmail-numproc
// @name:pt-BR   GMail - links em números de processos
// @namespace    http://nadameu.com.br
// @version      1.2.0
// @author       nadameu
// @description  Lê números de processos em e-mails e cria links para abertura no eproc
// @match        https://mail.google.com/mail/u/*
// @grant        none
// ==/UserScript==

(function () {
  'use strict';
  var CustomError = class extends Error {
    payload;
    name = 'CustomError';
    constructor(message, payload) {
      super(message);
      this.payload = payload;
    }
  };
  function try_catch(fn) {
    try {
      fn();
    } catch (err) {
      console.group('<gmail-numproc>');
      console.error(err);
      if (err instanceof CustomError) console.debug(err.payload);
      console.groupEnd();
    }
  }
  var RE_NUMPROCS = /\b\d{7}-?\d{2}\.?\d{4}\.?\d\.?\d{2}\.?\d{4}\b/g;
  function main() {
    window.addEventListener('hashchange', () =>
      try_catch(() => onhashchange())
    );
  }
  function onhashchange() {
    if (document.querySelectorAll('.gm-gmail-numproc__div').length > 0) return;
    let assunto;
    {
      const eltsAssunto = document.querySelectorAll('.hP');
      if (eltsAssunto.length === 0) return;
      if (eltsAssunto.length > 1) throw new Error('Assunto não encontrado.');
      assunto = eltsAssunto[0];
    }
    let corpo;
    {
      const eltsCorpo = document.querySelectorAll('.aHU.hx');
      if (eltsCorpo.length === 0) return;
      if (eltsCorpo.length > 1) throw new Error('Corpo não encontrado.');
      corpo = eltsCorpo[0];
    }
    const numprocs = new Set(
      [assunto, corpo]
        .values()
        .flatMap(el =>
          el.textContent
            .matchAll(RE_NUMPROCS)
            .map(numproc => remover_pontuacao(numproc[0]))
        )
    );
    if (numprocs.size === 0) return;
    add_styles();
    const div = document.createElement('div');
    div.className = 'gm-gmail-numproc__div';
    corpo.before(div);
    for (const numproc of [...numprocs].sort())
      div.append(...criar_linha(numproc), document.createElement('br'));
  }
  function remover_pontuacao(numproc) {
    return numproc.replace(/[.\-]/g, '');
  }
  function formatar(numproc) {
    return numproc.replace(
      /(\d{7})(\d{2})(\d{4})(\d)(\d{2})(\d{4})/,
      '$1-$2.$3.$4.$5.$6'
    );
  }
  function criar_linha(numproc) {
    return [
      formatar(numproc),
      ...urls(numproc).flatMap(([sistema, url]) => {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.textContent = sistema;
        return [' | ', link];
      }),
    ];
  }
  function urls(numproc) {
    const somente_digitos = remover_pontuacao(numproc);
    return [
      [
        'PR',
        `https://eproc.jfpr.jus.br/eprocV2/controlador.php?acao=processo_consultar_bi&num_processo_bi=${somente_digitos}`,
      ],
      [
        'RS',
        `https://eproc.jfrs.jus.br/eprocV2/controlador.php?acao=processo_consultar_bi&num_processo_bi=${somente_digitos}`,
      ],
      [
        'SC',
        `https://eproc.jfsc.jus.br/eprocV2/controlador.php?acao=processo_consultar_bi&num_processo_bi=${somente_digitos}`,
      ],
      [
        'TRF4',
        `https://eproc.trf4.jus.br/eproc2trf4/controlador.php?acao=processo_consultar_bi&num_processo_bi=${somente_digitos}`,
      ],
      [
        'SEI',
        `https://sei.trf4.jus.br/sei/controlador.php?acao=procedimento_trabalhar&protocolo_pesquisa=${somente_digitos}`,
      ],
      [
        'SEEU',
        `https://seeu-consulta-pub.pje.jus.br/seeu/processo/consultaPublica.do?actionType=iniciar&numeroProcesso=${somente_digitos}`,
      ],
    ];
  }
  function add_styles() {
    if (document.head.querySelector('style[id="gm-gmail-numproc"]')) return;
    const style = document.createElement('style');
    style.id = 'gm-gmail-numproc';
    style.textContent = `
.gm-gmail-numproc__div {
  margin: 20px 0 0 72px;
  border: 1px solid #cac;
  padding: .3em .5ch;
  border-radius: .5ch;
  width: fit-content;
  background: #fef;
  font-size: .875rem;

  a {
    color: #614;
  }
}

.gm-gmail-numproc__div::before {
  content: 'Processos mencionados';
  display: block;
}
`;
    document.head.append(style);
  }
  try_catch(main);
})();
