import cps from './__exemplos__/cps.json';
import { lerDocumentos } from './documentos';

const html = cps[1].acf.documentos;

test('um documento para cada link, na ordem do site', () => {
  expect(lerDocumentos(html)).toHaveLength(9);
});

test('o nome é o texto do link', () => {
  expect(lerDocumentos('<a href="https://a/1.pdf">01 - Edital</a>')[0].nome).toBe('01 - Edital');
});

test('o nome vem sem tags, sem códigos e sem espaços sobrando', () => {
  const [primeiro] = lerDocumentos('<a href="https://a/1.pdf">&nbsp;<strong>02 &#8211; Errata</strong>\r\n </a>');
  expect(primeiro.nome).toBe('02 – Errata');
});

test('o link é o href', () => {
  expect(lerDocumentos('<a target="_blank" href="https://a/1.pdf">Edital</a>')[0].link).toBe('https://a/1.pdf');
});

test('ignora link sem endereço ou sem nome', () => {
  const entrada = '<a name="topo">Topo</a><a href="https://a/vazio.pdf">&nbsp;</a><a href="https://a/1.pdf">Edital</a>';
  expect(lerDocumentos(entrada)).toEqual([{ nome: 'Edital', link: 'https://a/1.pdf' }]);
});

test('sem documentos, devolve lista vazia', () => {
  expect(lerDocumentos('')).toEqual([]);
  expect(lerDocumentos('&nbsp;\r\n\r\n&nbsp;')).toEqual([]);
});
