// ==UserScript==
// @name         bnmp-destacar-alertas
// @name:pt-BR   BNMP - Destacar alertas com conteúdo
// @namespace    http://nadameu.com.br
// @version      3.0.0
// @author       nadameu
// @description  Destaca as categorias de alerta do BNMP que possuem conteúdo
// @match        https://bnmp.pdpj.jus.br/*
// @match        https://bnmp-preprod.pdpj.jus.br/*
// @grant        GM_addStyle
// ==/UserScript==

(function () {
  'use strict';
  var s = new Set();
  var _css = async t => {
    if (s.has(t)) return;
    s.add(t);
    (c => {
      if (typeof GM_addStyle === 'function') GM_addStyle(c);
      else
        (document.head || document.documentElement)
          .appendChild(document.createElement('style'))
          .append(c);
    })(t);
  };
  _css(
    ' ._body_10rt1_1 ._card_10rt1_1._vazio_10rt1_1{opacity:.4;--gm-border-color:transparent}._body_10rt1_1 .alert-card__description{height:100%}._body_10rt1_1 .alert-card__tipo-baixa{color:var(--gm-card-color);margin-bottom:.75rem}._body-inicial_10rt1_12 .alerta-card._card_10rt1_1{border:1px solid var(--gm-border-color);box-shadow:var(--shadow-control);border-radius:12px;&>span.alerta-quantidade{background:var(--color-alert-count);color:var(--color-alert-count-contrast);text-align:center;border-radius:10px;padding:.5rem .75rem;font-size:1.7vh;font-weight:700}}._body-alertas_10rt1_28 ._card_10rt1_1>button{border:1px solid var(--gm-border-color);padding-block:.75rem}._grid_10rt1_32 ._card_10rt1_1._manual_10rt1_32{--gm-card-color:#854747}._grid_10rt1_32 ._card_10rt1_1._automatico_10rt1_35{--gm-card-color:#857547}._grid_10rt1_32 ._card_10rt1_1{--color-alert-count:var(--gm-card-color);--gm-border-color:var(--gm-card-color)}\n/*$vite$:1*/ '
  );
  var name = 'bnmp-destacar-alertas';
  var index_module_default = {
    'body': '_body_10rt1_1',
    'card': '_card_10rt1_1',
    'vazio': '_vazio_10rt1_1',
    'body-inicial': '_body-inicial_10rt1_12',
    'body-alertas': '_body-alertas_10rt1_28',
    'grid': '_grid_10rt1_32',
    'manual': '_manual_10rt1_32',
    'automatico': '_automatico_10rt1_35',
  };
  wrap_error(main)();
  function wrap_error(fn) {
    return (...args) => {
      try {
        fn(...args);
      } catch (err) {
        console.group(`<${name}>`);
        console.error(err);
        console.groupEnd();
      }
    };
  }
  var collator;
  function main() {
    const map = new WeakMap();
    const mutation_observer = new MutationObserver(
      wrap_error(() => {
        const dados = (() => {
          if (document.location.pathname === '/pagina-inicial') {
            const grids = new Set();
            const cards = document
              .querySelectorAll(
                'bnmp-dashboard-alertas > section.alertas > div.alertas-grid > button.alerta-card:has(span.alerta-titulo) > span.alerta-quantidade'
              )
              .values()
              .map(span => {
                const texto_qtd = span.textContent.trim();
                const quantidade = Number(texto_qtd);
                if (texto_qtd === '' || Number.isNaN(quantidade))
                  throw new Error(
                    'Não foi possível obter a quantidade de alertas do card.'
                  );
                const card = span.parentElement;
                const descricao = card
                  .querySelector('span.alerta-titulo')
                  .firstChild?.textContent?.trim();
                if (descricao === void 0)
                  throw new Error(
                    'Não foi possível obter a descrição do card.'
                  );
                const grid = card.parentElement;
                grids.add(grid);
                return {
                  tipo_baixa: 1,
                  descricao,
                  quantidade,
                  card,
                };
              })
              .toArray();
            if (grids.size === 0) return null;
            else if (grids.size > 1)
              throw new Error(
                'Não foi possível obter o elemento pai dos cards.'
              );
            return {
              pagina: 0,
              grid: [...grids][0],
              cards,
            };
          } else if (document.location.pathname.match(/^\/alertas\/?/)) {
            const grids = new Set();
            const cards = document
              .querySelectorAll(
                'bnmp-alertas div.dashboard-grid > bnmp-alertas-card > button.alert-card:has(span.alert-card__description > span.alert-card__tipo-baixa) > span.alert-card__total'
              )
              .values()
              .map(span => {
                const texto_qtd = span.textContent.trim();
                const quantidade = Number(texto_qtd);
                if (texto_qtd === '' || Number.isNaN(quantidade))
                  throw new Error(
                    'Não foi possível obter a quantidade de alertas do card.'
                  );
                const sub_card = span.parentElement;
                const elemento_descricao = sub_card.querySelector(
                  'span.alert-card__description'
                );
                const descricao =
                  elemento_descricao.lastChild?.textContent?.trim();
                if (descricao === void 0)
                  throw new Error(
                    'Não foi possível obter a descrição do card.'
                  );
                const tipo_baixa = [
                  elemento_descricao.querySelector(
                    ':scope > span.alert-card__tipo-baixa'
                  ),
                ]
                  .map(el => el.textContent?.trim())
                  .map(t =>
                    t === 'Alerta Automático-'
                      ? 0
                      : t === 'Alerta Manual-'
                        ? 1
                        : void 0
                  )[0];
                if (tipo_baixa === void 0)
                  throw new Error(
                    'Não foi possível obter o tipo de baixa do card.'
                  );
                const card = sub_card.parentElement;
                const grid = card.parentElement;
                grids.add(grid);
                return {
                  tipo_baixa,
                  descricao,
                  quantidade,
                  card,
                };
              })
              .toArray();
            if (grids.size === 0) return null;
            else if (grids.size > 1)
              throw new Error(
                'Não foi possível obter o elemento pai dos cards.'
              );
            return {
              pagina: 1,
              grid: [...grids][0],
              cards,
            };
          } else return null;
        })();
        if (dados === null) return;
        const changes = dados.cards
          .map(({ tipo_baixa, descricao, quantidade, card }) => {
            let status = !map.has(card)
              ? 'new'
              : map.get(card) !== quantidade
                ? 'changed'
                : 'unchanged';
            if (status === 'unchanged') return { status };
            else
              return {
                card,
                descricao,
                quantidade,
                tipo_baixa,
                status,
              };
          })
          .filter(x => x.status !== 'unchanged');
        if (changes.length === 0) return;
        for (const { status, quantidade, card, tipo_baixa } of changes) {
          map.set(card, quantidade);
          card.classList.toggle(index_module_default.vazio, quantidade === 0);
          if (status === 'new') {
            card.classList.add(index_module_default.card);
            card.classList.toggle(
              index_module_default.manual,
              tipo_baixa === 1
            );
            card.classList.toggle(
              index_module_default.automatico,
              tipo_baixa === 0
            );
          }
        }
        if (changes.some(c => c.status === 'new')) {
          dados.grid.classList.add(index_module_default.grid);
          document.body.classList.toggle(
            index_module_default['body-inicial'],
            dados.pagina === 0
          );
          document.body.classList.toggle(
            index_module_default['body-alertas'],
            dados.pagina === 1
          );
          if (dados.pagina === 1) {
            collator ??= new Intl.Collator('pt', { sensitivity: 'base' });
            const sorted = [...dados.cards].sort(
              concatCompare(
                compareBy(c => (c.quantidade > 0 ? -1 : 1)),
                compareBy(c => (c.tipo_baixa === 1 ? -1 : 1)),
                compareBy(c => c.descricao, collator.compare)
              )
            );
            dados.grid.append(
              ...sorted.flatMap(c => [c.card, c.card.nextSibling])
            );
          }
        }
        console.log('changed');
      })
    );
    mutation_observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
    document.addEventListener('beforeunload', () => {
      mutation_observer.disconnect();
    });
    document.body.classList.add(index_module_default.body);
  }
  function defaultCompare(a, b) {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }
  function concatCompare(...fns) {
    return (a, b) => {
      for (const fn of fns) {
        const result = fn(a, b);
        if (result !== 0) return result;
      }
      return 0;
    };
  }
  function compareBy(keyFn, compareFn = defaultCompare) {
    return (a, b) => compareFn(keyFn(a), keyFn(b));
  }
})();
