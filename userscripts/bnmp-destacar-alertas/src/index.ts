import * as pkg from '../package.json';
import classes from './index.module.css';

const enum TipoBaixa {
  AUTOMATICO,
  MANUAL,
}
interface CardInfo {
  tipo_baixa: TipoBaixa;
  descricao: string;
  quantidade: number;
  card: HTMLElement;
}

const enum TipoPagina {
  INICIAL,
  ALERTAS,
}
interface GridInfo {
  pagina: TipoPagina;
  grid: HTMLElement;
  cards: CardInfo[];
}

wrap_error(main)();

function wrap_error<A extends unknown[]>(fn: (...args: A) => void) {
  return (...args: A) => {
    try {
      fn(...args);
    } catch (err) {
      console.group(`<${pkg.name}>`);
      console.error(err);
      console.groupEnd();
    }
  };
}

let collator: Intl.Collator | undefined;
function main() {
  const map = new WeakMap<HTMLElement, number>();
  const mutation_observer = new MutationObserver(
    wrap_error(() => {
      const dados = ((): GridInfo | null => {
        if (document.location.pathname === '/pagina-inicial') {
          const grids = new Set<HTMLElement>();
          const cards = document
            .querySelectorAll(
              'bnmp-dashboard-alertas > section.alertas > div.alertas-grid > button.alerta-card:has(span.alerta-titulo) > span.alerta-quantidade'
            )
            .values()
            .map((span): CardInfo => {
              const texto_qtd = span.textContent.trim();
              const quantidade = Number(texto_qtd);
              if (texto_qtd === '' || Number.isNaN(quantidade)) {
                throw new Error(
                  'Não foi possível obter a quantidade de alertas do card.'
                );
              }
              const card = span.parentElement!;
              const titulo =
                card.querySelector<HTMLElement>('span.alerta-titulo')!;
              const descricao = titulo.firstChild?.textContent?.trim();
              if (descricao === undefined) {
                throw new Error('Não foi possível obter a descrição do card.');
              }
              const grid = card.parentElement!;
              grids.add(grid);
              return {
                tipo_baixa: TipoBaixa.MANUAL,
                descricao,
                quantidade,
                card,
              };
            })
            .toArray();
          if (grids.size === 0) {
            return null;
          } else if (grids.size > 1) {
            throw new Error('Não foi possível obter o elemento pai dos cards.');
          }
          return {
            pagina: TipoPagina.INICIAL,
            grid: [...grids][0]!,
            cards,
          };
        } else if (document.location.pathname.match(/^\/alertas\/?/)) {
          const grids = new Set<HTMLElement>();
          const cards = document
            .querySelectorAll(
              'bnmp-alertas div.dashboard-grid > bnmp-alertas-card > button.alert-card:has(span.alert-card__description > span.alert-card__tipo-baixa) > span.alert-card__total'
            )
            .values()
            .map((span): CardInfo => {
              const texto_qtd = span.textContent.trim();
              const quantidade = Number(texto_qtd);
              if (texto_qtd === '' || Number.isNaN(quantidade)) {
                throw new Error(
                  'Não foi possível obter a quantidade de alertas do card.'
                );
              }
              const sub_card = span.parentElement!;
              const elemento_descricao = sub_card.querySelector<HTMLElement>(
                'span.alert-card__description'
              )!;
              const descricao =
                elemento_descricao.lastChild?.textContent?.trim();
              if (descricao === undefined) {
                throw new Error('Não foi possível obter a descrição do card.');
              }
              const tipo_baixa = [
                elemento_descricao.querySelector<HTMLElement>(
                  ':scope > span.alert-card__tipo-baixa'
                )!,
              ]
                .map(el => el.textContent?.trim())
                .map(t =>
                  t === 'Alerta Automático-'
                    ? TipoBaixa.AUTOMATICO
                    : t === 'Alerta Manual-'
                      ? TipoBaixa.MANUAL
                      : undefined
                )[0];
              if (tipo_baixa === undefined) {
                throw new Error(
                  'Não foi possível obter o tipo de baixa do card.'
                );
              }
              const card = sub_card.parentElement!;
              const grid = card.parentElement!;
              grids.add(grid);
              return {
                tipo_baixa,
                descricao,
                quantidade,
                card,
              };
            })
            .toArray();
          if (grids.size === 0) {
            return null;
          } else if (grids.size > 1) {
            throw new Error('Não foi possível obter o elemento pai dos cards.');
          }
          return {
            pagina: TipoPagina.ALERTAS,
            grid: [...grids][0]!,
            cards,
          };
        } else {
          return null;
        }
      })();
      if (dados === null) return;
      const changes = dados.cards
        .map(
          ({
            tipo_baixa,
            descricao,
            quantidade,
            card,
          }):
            | {
                status: 'unchanged';
              }
            | ({
                status: 'changed' | 'new';
              } & CardInfo) => {
            let status = !map.has(card)
              ? ('new' as const)
              : map.get(card) !== quantidade
                ? ('changed' as const)
                : ('unchanged' as const);
            if (status === 'unchanged') return { status };
            else return { card, descricao, quantidade, tipo_baixa, status };
          }
        )
        .filter(x => x.status !== 'unchanged');
      if (changes.length === 0) return;
      for (const { status, quantidade, card, tipo_baixa } of changes) {
        map.set(card, quantidade);
        card.classList.toggle(classes.vazio!, quantidade === 0);
        if (status === 'new') {
          card.classList.add(classes.card!);
          card.classList.toggle(
            classes.manual!,
            tipo_baixa === TipoBaixa.MANUAL
          );
          card.classList.toggle(
            classes.automatico!,
            tipo_baixa === TipoBaixa.AUTOMATICO
          );
        }
      }

      if (changes.some(c => c.status === 'new')) {
        dados.grid.classList.add(classes.grid!);
        document.body.classList.toggle(
          classes['body-inicial']!,
          dados.pagina === TipoPagina.INICIAL
        );
        document.body.classList.toggle(
          classes['body-alertas']!,
          dados.pagina === TipoPagina.ALERTAS
        );
        if (dados.pagina === TipoPagina.ALERTAS) {
          collator ??= new Intl.Collator('pt', { sensitivity: 'base' });
          const sorted = [...dados.cards].sort(
            concatCompare(
              compareBy(c => (c.quantidade > 0 ? -1 : 1)),
              compareBy(c => (c.tipo_baixa === TipoBaixa.MANUAL ? -1 : 1)),
              compareBy(c => c.descricao, collator.compare)
            )
          );
          dados.grid.append(
            ...sorted.flatMap(c => [c.card, c.card.nextSibling!])
          );
        }
      }
      console.log('changed');
    })
  );
  mutation_observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('beforeunload', () => {
    mutation_observer.disconnect();
  });
  document.body.classList.add(classes.body!);
}

function defaultCompare<T>(a: T, b: T): number {
  if (a < b) return -1;
  if (a > b) return +1;
  return 0;
}
function concatCompare<T>(
  ...fns: ((a: T, b: T) => number)[]
): (a: T, b: T) => number {
  return (a, b) => {
    for (const fn of fns) {
      const result = fn(a, b);
      if (result !== 0) return result;
    }
    return 0;
  };
}
function compareBy<T, K>(
  keyFn: (item: T) => K,
  compareFn: (a: K, b: K) => number = defaultCompare
): (a: T, b: T) => number {
  return (a, b) => compareFn(keyFn(a), keyFn(b));
}
