import { DomUtils, parseDocument } from 'htmlparser2';

const SITE = 'https://cisbaf.org.br';
export const ENDERECO = `${SITE}/wp-json/wp/v2/pages/96?_fields=content`;

export type Banner = { imagem: string; link: string | null };

export async function buscarBanners(): Promise<Banner[]> {
  const resposta = await fetch(ENDERECO);
  if (!resposta.ok) {
    throw new Error(`O site respondeu ${resposta.status}`);
  }
  const pagina = (await resposta.json()) as { content: { rendered: string } };
  return lerBanners(pagina.content.rendered);
}

export function lerBanners(html: string): Banner[] {
  const documento = parseDocument(html);
  const slides = DomUtils.findAll((e) => e.name === 'div' && !!e.attribs.class?.split(/\s+/).includes('carousel-slide'), documento.children);

  return slides.flatMap((slide) => {
    const img = DomUtils.findOne((e) => e.name === 'img', slide.children);
    const origem = img?.attribs['data-src'] ?? img?.attribs.src;
    if (!origem) return [];

    const href = DomUtils.findOne((e) => e.name === 'a', slide.children)?.attribs.href ?? '';
    // O Android bloqueia http no app publicado.
    const link = /^https?:\/\//i.test(href) ? href.replace(/^http:/i, 'https:') : null;

    return [{ imagem: new URL(origem, SITE).href, link }];
  });
}
