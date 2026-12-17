import { manchete, resumo } from './manchete';

const texto =
  '<p>REUNIÃO NA BAIXADA</p><p>Nesta quinta-feira, o Cisbaf realizou uma reunião sobre a saúde na Baixada Fluminense, com o SAMU e o HGNI.</p>';

test('escreve o título como o texto escreve, com nomes e siglas', () => {
  expect(manchete('CISBAF FAZ REUNIÃO SOBRE SAÚDE NA BAIXADA FLUMINENSE COM O HGNI – RJ', texto)).toBe(
    'Cisbaf faz reunião sobre saúde na Baixada Fluminense com o HGNI – RJ',
  );
});

test('sem pista no texto, mantém siglas e números romanos', () => {
  expect(manchete('SAMU NA METROPOLITANA I', '')).toBe('SAMU na metropolitana I');
});

test('não mexe em título que já veio em letra normal', () => {
  expect(manchete('Cisbaf abre processo', texto)).toBe('Cisbaf abre processo');
});

test('o resumo é o primeiro parágrafo longo, cortado numa palavra inteira', () => {
  const curto = resumo(texto, 40);
  expect(curto).toBe('Nesta quinta-feira, o Cisbaf realizou…');
});
