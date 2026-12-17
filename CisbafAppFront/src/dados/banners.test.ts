import { buscarBanners, ENDERECO, lerBanners } from './banners';

const slide = (href: string, img: string) => `<div class="carousel-slide"><a href="${href}" target="_blank"><img ${img} alt="Banner"></a></div>`;

const html =
  '<div class="carousel-track">' +
  slide('#', 'src="/wp-content/uploads/bem-vindo.jpg"') +
  slide('http://atendimentocrur.cisbaf.org.br/', 'src="/wp-content/uploads/boletim.png"') +
  slide('https://combateassedio.cisbaf.org.br/', 'data-src="https://outro.site/c.png" src="data:image/gif;base64,AA"') +
  '</div><script>wrapper.querySelectorAll(".carousel-slide")</script>';

function siteResponde(corpo: unknown, status = 200) {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: status < 400, status, json: async () => corpo });
}

test('pede a página inicial do site', async () => {
  siteResponde({ content: { rendered: html } });
  await expect(buscarBanners()).resolves.toHaveLength(3);
  expect(jest.mocked(globalThis.fetch).mock.calls[0][0]).toBe(ENDERECO);
});

test('completa o endereço da imagem e usa data-src quando houver', () => {
  expect(lerBanners(html).map((b) => b.imagem)).toEqual([
    'https://cisbaf.org.br/wp-content/uploads/bem-vindo.jpg',
    'https://cisbaf.org.br/wp-content/uploads/boletim.png',
    'https://outro.site/c.png',
  ]);
});

test('link "#" vira null e http vira https', () => {
  expect(lerBanners(html).map((b) => b.link)).toEqual([null, 'https://atendimentocrur.cisbaf.org.br/', 'https://combateassedio.cisbaf.org.br/']);
});

test('página sem carrossel: lista vazia', () => {
  expect(lerBanners('<p>Sem banner hoje</p>')).toEqual([]);
});

test('site com erro: lança um Error', async () => {
  siteResponde({}, 500);
  await expect(buscarBanners()).rejects.toThrow('500');
});
