import { beforeEach, describe, expect, it } from 'vitest';
import { formatar, onhashchange, remover_pontuacao, urls } from '../src/main';

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('números de processos', () => {
  it('remove pontuação', () => {
    expect(remover_pontuacao('5000001-23.2024.4.04.7000')).toBe(
      '50000012320244047000'
    );
  });

  it('formata o número', () => {
    expect(formatar('50000012320244047000')).toBe('5000001-23.2024.4.04.7000');
  });

  it('cria links para todos os sistemas', () => {
    const links = urls('50000012320244047000');
    expect(links.map(([sistema]) => sistema)).toEqual([
      'PR',
      'RS',
      'SC',
      'TRF4',
      'SEI',
      'SEEU',
    ]);
  });

  it('insere links no corpo de uma mensagem', () => {
    document.body.innerHTML =
      '<span class="hP">Processo 5000001-23.2024.4.04.7000</span>' +
      '<div class="aHU hx">Corpo da mensagem</div>';

    onhashchange();

    const div = document.querySelector('.gm-gmail-numproc__div');
    expect(div?.textContent).toContain('5000001-23.2024.4.04.7000');
  });
});
