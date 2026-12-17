import cps from './__exemplos__/cps.json';
import { buscarProcessos, ENDERECO, type ProcessoDoSite } from './processos';

const exemplos = cps as unknown as ProcessoDoSite[];

/** Faz o papel do site: nenhum teste usa a internet. */
function siteResponde(corpo: unknown, status = 200) {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: async () => corpo,
  });
}

beforeEach(() => siteResponde(cps));

test('pede os processos ao site, até 100 de uma vez, com _embed', async () => {
  await buscarProcessos();
  const pedido = String(jest.mocked(globalThis.fetch).mock.calls[0][0]);
  expect(pedido.startsWith(`${ENDERECO}?`)).toBe(true);
  expect(pedido).toContain('_embed');
  expect(pedido).toContain('per_page=100');
});

test('devolve um processo para cada item, na ordem do site', async () => {
  const processos = await buscarProcessos();
  expect(processos.map((p) => p.id)).toEqual([1851, 2011, 1969]);
});

test('preenche o título', async () => {
  const [primeiro] = await buscarProcessos();
  expect(primeiro.titulo).toBe('Processo Seletivo Simplificado 001/2026');
});

test('tira os códigos do título', async () => {
  siteResponde([{ ...exemplos[0], title: { rendered: 'Processo 001 &#8211; SAMU' } }]);
  const [primeiro] = await buscarProcessos();
  expect(primeiro.titulo).toBe('Processo 001 – SAMU');
});

test('preenche o começo e o fim das inscrições', async () => {
  const [primeiro] = await buscarProcessos();
  expect(primeiro.inicioInscricao).toBe('20260430');
  expect(primeiro.fimInscricao).toBe('20260504');
});

test('preenche objeto, observação e documentos', async () => {
  const [primeiro, segundo] = await buscarProcessos();
  expect(primeiro.objeto).toContain('médicos');
  expect(primeiro.observacao).toContain('SUSPENSO');
  expect(primeiro.documentos).toBe('');
  expect(segundo.observacao).toBe('');
  expect(segundo.documentos).toContain('<a ');
});

test('preenche a situação', async () => {
  const processos = await buscarProcessos();
  expect(processos.map((p) => p.situacao)).toEqual(['Vigente', 'Encerrado', 'Vigente']);
});

test('acha a situação pelo nome do grupo, não pela posição', async () => {
  const termos = exemplos[0]._embedded?.['wp:term'] ?? [];
  siteResponde([{ ...exemplos[0], _embedded: { 'wp:term': [...termos].reverse() } }]);
  const [primeiro] = await buscarProcessos();
  expect(primeiro.situacao).toBe('Vigente');
});

test('sem a situação, fica um texto vazio', async () => {
  siteResponde([{ ...exemplos[0], _embedded: undefined }]);
  const [primeiro] = await buscarProcessos();
  expect(primeiro.situacao).toBe('');
});

test('site com erro: lança um Error', async () => {
  siteResponde({ code: 'erro' }, 500);
  await expect(buscarProcessos()).rejects.toThrow('500');
});
