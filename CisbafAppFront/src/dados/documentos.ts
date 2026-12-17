import { DomUtils, parseDocument } from 'htmlparser2';

export type Documento = { nome: string; link: string };

export function lerDocumentos(html: string): Documento[] {
  const pagina = parseDocument(html);
  const tags = DomUtils.findAll((e) => e.name === 'a', pagina.children);

  const documentos = tags.map((tag) => {
    const nome = DomUtils.textContent(tag).trim();
    const link = tag.attribs.href ?? '';
    return { nome, link };
  });

  return documentos.filter((d) => d.nome && d.link);
}
