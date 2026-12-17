// Este arquivo é seu.
import { decodeHTML } from 'entities';
import { DomUtils, parseDocument } from 'htmlparser2';

export const ENDERECO = 'https://cisbaf.org.br/wp-json/wp/v2/posts';
export const POR_PAGINA = 10;

/** A notícia como o app usa. */
export type Noticia = {
  id: number;
  titulo: string;
  /** Como o site manda: "2026-12-16T09:37:08" */
  data: string;
  capa: string | null;
  link: string;
  /** O texto como o site manda, em HTML. */
  texto: string;
  /** Galeria de fotos. Só vem ao abrir a notícia. */
  fotos?: string[];
};

/** Um pedaço do que o site devolve: só o que interessa aqui. O "?" marca o que pode não vir. */
export type PostDoSite = {
  id: number;
  date: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string };
  _embedded?: {
    'wp:featuredmedia'?: {
      source_url: string;
      media_details?: { sizes?: { large?: { source_url: string } } };
    }[];
  };
};

/** Busca uma leva de notícias, da mais nova para a mais antiga. Depois da última leva, devolve []. */
export async function buscarNoticias(pagina = 1): Promise<Noticia[]> {
  const resposta = await fetch(`${ENDERECO}?_embed&per_page=${POR_PAGINA}&page=${pagina}`);
  // O WordPress responde 400 quando se pede uma página que não existe.
  if (resposta.status === 400 && pagina > 1) return [];
  const posts = await ler<PostDoSite[]>(resposta);
  return posts.map(paraNoticia);
}

export async function buscarNoticia(id: string): Promise<Noticia> {
  const resposta = await fetch(`${ENDERECO}/${id}?_embed`);
  const noticia = paraNoticia(await ler<PostDoSite>(resposta));
  return { ...noticia, fotos: await buscarFotos(noticia.link) };
}

/** A galeria não vem na API: só existe na página do site. Se a página falhar, a notícia abre sem ela. */
async function buscarFotos(link: string) {
  try {
    const resposta = await fetch(link);
    return resposta.ok ? lerGaleria(await resposta.text()) : [];
  } catch (erro) {
    console.warn('galeria de fotos falhou:', erro);
    return [];
  }
}

export function lerGaleria(pagina: string) {
  const documento = parseDocument(pagina);
  return DomUtils.findAll((e) => e.name === 'img' && !!e.attribs.class?.includes('cn-gallery-img'), documento.children)
    .map((imagem) => imagem.attribs['data-src'] ?? imagem.attribs.src)
    .filter((endereco) => endereco?.startsWith('https://'));
}

async function ler<T>(resposta: Response) {
  if (!resposta.ok) {
    throw new Error(`O site respondeu ${resposta.status}`);
  }
  return (await resposta.json()) as T;
}

function paraNoticia(post: PostDoSite): Noticia {
  const imagem = post._embedded?.['wp:featuredmedia']?.[0];
  return {
    id: post.id,
    titulo: decodeHTML(post.title.rendered),
    data: post.date,
    capa: imagem?.media_details?.sizes?.large?.source_url ?? imagem?.source_url ?? null,
    link: post.link,
    texto: post.content.rendered,
  };
}
