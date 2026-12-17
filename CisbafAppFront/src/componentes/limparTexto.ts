import { DomUtils, parseDocument } from 'htmlparser2';

/** Pedaços da página do site (Elementor) que não fazem parte da notícia. */
const SOBRAM = ['elementor-widget-tl-post-title', 'elementor-widget-shortcode'];

export function limparTexto(html: string) {
  const documento = parseDocument(html);

  const fora = DomUtils.findAll(
    (e) => ['svg', 'nav', 'style', 'script'].includes(e.name) || SOBRAM.some((classe) => e.attribs.class?.includes(classe)),
    documento.children,
  );
  fora.forEach((e) => DomUtils.removeElement(e));

  // O site só carrega as fotos antigas com JavaScript: o endereço real fica em data-src.
  for (const imagem of DomUtils.findAll((e) => e.name === 'img', documento.children)) {
    const real = imagem.attribs['data-src'];
    if (!real) continue;
    imagem.attribs.src = real;
    delete imagem.attribs.srcset;
    delete imagem.attribs.sizes;
  }

  return DomUtils.getOuterHTML(documento, { encodeEntities: 'utf8' });
}
