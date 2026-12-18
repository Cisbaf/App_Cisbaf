import assert from 'node:assert/strict';
import { test } from 'node:test';

import { paraFormulario, paraPedido, VAZIO, type Botao } from './botoes.ts';

const botao: Botao = {
  id: 1,
  titulo: 'Intranet',
  iconeIos: 'doc',
  iconeAndroid: 'description',
  tela: null,
  endereco: 'https://intranet.example/',
  grupo: null,
  somenteColaborador: true,
  ordem: 3,
};

test('editar sem mudar nada manda o mesmo botão', () => {
  const { id, ...esperado } = botao;

  assert.deepEqual(paraPedido(paraFormulario(botao)), esperado);
});

test('o lugar escolhido vira grupo e marca de colaborador', () => {
  assert.partialDeepStrictEqual(paraPedido({ ...VAZIO, local: 'consorcio' }), { grupo: 'consorcio', somenteColaborador: false });
  assert.partialDeepStrictEqual(paraPedido({ ...VAZIO, local: 'colaborador' }), { grupo: null, somenteColaborador: true });
  assert.partialDeepStrictEqual(paraPedido({ ...VAZIO, local: 'publico' }), { grupo: null, somenteColaborador: false });
});

test('com tela do app não vai endereço, e sem ordem a API decide', () => {
  assert.partialDeepStrictEqual(paraPedido({ ...VAZIO, tela: 'processos', endereco: 'https://x.example' }), {
    tela: 'processos',
    endereco: null,
    ordem: null,
  });
});
