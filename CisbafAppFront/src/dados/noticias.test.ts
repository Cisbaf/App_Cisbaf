import posts from './__exemplos__/posts.json';
import { buscarNoticia, buscarNoticias, ENDERECO, type PostDoSite } from './noticias';

const exemplos = posts as unknown as PostDoSite[];
const midia = (indice: number) => exemplos[indice]._embedded?.['wp:featuredmedia']?.[0];

/** Faz o papel do site: nenhum teste usa a internet. */
function siteResponde(corpo: unknown, status = 200) {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: async () => corpo,
  });
}

beforeEach(() => siteResponde(posts));

const pedido = () => jest.mocked(globalThis.fetch).mock.calls[0][0];

test('busca a primeira leva de notícias', async () => {
  await buscarNoticias();
  expect(pedido()).toBe(`${ENDERECO}?_embed&per_page=10&page=1`);
});

test('busca a leva pedida', async () => {
  await buscarNoticias(3);
  expect(pedido()).toContain('&page=3');
});

test('depois da última leva, devolve lista vazia', async () => {
  siteResponde({ code: 'rest_post_invalid_page_number' }, 400);
  await expect(buscarNoticias(8)).resolves.toEqual([]);
});

test('busca uma notícia só, pelo número', async () => {
  siteResponde(exemplos[0]);
  const noticia = await buscarNoticia('3205');
  expect(pedido()).toBe(`${ENDERECO}/3205?_embed`);
  expect(noticia.id).toBe(3205);
});

const pagina =
  '<img class="logo" src="https://a/logo.png">' +
  '<a class="cn-gallery-item"><img class="cn-gallery-img lazyload" data-src="https://a/1.jpg" src="data:image/svg+xml;base64,AA"></a>' +
  '<a class="cn-gallery-item"><img class="cn-gallery-img" src="https://a/2.jpg"></a>';

test('a notícia aberta traz a galeria de fotos da página do site', async () => {
  globalThis.fetch = jest
    .fn()
    .mockResolvedValueOnce({ ok: true, status: 200, json: async () => exemplos[0] })
    .mockResolvedValueOnce({ ok: true, status: 200, text: async () => pagina });
  const noticia = await buscarNoticia('3205');
  expect(jest.mocked(globalThis.fetch).mock.calls[1][0]).toBe(exemplos[0].link);
  expect(noticia.fotos).toEqual(['https://a/1.jpg', 'https://a/2.jpg']);
});

test('se a página do site falhar, a notícia abre sem galeria', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  globalThis.fetch = jest
    .fn()
    .mockResolvedValueOnce({ ok: true, status: 200, json: async () => exemplos[0] })
    .mockRejectedValueOnce(new Error('sem rede'));
  await expect(buscarNoticia('3205')).resolves.toMatchObject({ id: 3205, fotos: [] });
});

test('devolve uma notícia por post, na ordem do site', async () => {
  const noticias = await buscarNoticias();
  expect(noticias.map((n) => n.id)).toEqual([3205, 3033, 3176]);
});

test('preenche data e link', async () => {
  const [primeira] = await buscarNoticias();
  expect(primeira.data).toBe(exemplos[0].date);
  expect(primeira.link).toBe(exemplos[0].link);
});

test('preenche o texto', async () => {
  const [primeira] = await buscarNoticias();
  expect(primeira.texto).toBe(exemplos[0].content.rendered);
});

test('tira os códigos do título', async () => {
  const noticias = await buscarNoticias();
  expect(noticias[1].titulo).toContain('CISAMURES – CONSÓRCIO');
  expect(noticias[1].titulo).not.toContain('&#');
});

test('capa: usa o tamanho large', async () => {
  const [primeira] = await buscarNoticias();
  expect(primeira.capa).toBe(midia(0)?.media_details?.sizes?.large?.source_url);
});

test('capa: sem large, usa o original', async () => {
  const noticias = await buscarNoticias();
  expect(noticias[1].capa).toBe(midia(1)?.source_url);
});

test('capa: sem imagem, é null', async () => {
  const noticias = await buscarNoticias();
  expect(noticias[2].capa).toBeNull();
});

test('site com erro: lança um Error', async () => {
  siteResponde({ code: 'erro' }, 500);
  await expect(buscarNoticias()).rejects.toThrow();
});
