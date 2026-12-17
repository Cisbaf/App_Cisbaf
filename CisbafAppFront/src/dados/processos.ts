import { decodeHTML } from 'entities';

export const ENDERECO = 'https://cisbaf.org.br/wp-json/wp/v2/cps';

export type Processo = {
  id: number;
  titulo: string;
  situacao: string;
  inicioInscricao: string;
  fimInscricao: string;
  objeto: string;
  observacao: string;
  documentos: string;
};

export type ProcessoDoSite = {
  id: number;
  title: { rendered: string };
  acf: {
    'inicio-inscricao': string;
    'fim-inscricao': string;
    objeto?: string;
    observacao?: string;
    documentos?: string;
  };
  _embedded?: {
    'wp:term'?: { taxonomy: string; name: string }[][];
  };
};

export async function buscarProcessos(): Promise<Processo[]> {
  const resposta = await fetch(`${ENDERECO}?_embed&per_page=100`);
  if (!resposta.ok) {
    throw new Error(`O site respondeu ${resposta.status}`);
  }

  // "as" não é um cast do Java: não confere nada quando o app roda.
  const itens = (await resposta.json()) as ProcessoDoSite[];

  return itens.map(paraProcesso);
}

function paraProcesso(item: ProcessoDoSite): Processo {
  // ?. devolve undefined em vez de quebrar, se o campo não existir.
  const situacao = item._embedded?.['wp:term']?.flat().find((termo) => termo.taxonomy === 'status_cps');

  return {
    id: item.id,
    titulo: decodeHTML(item.title.rendered),
    situacao: situacao?.name ?? '',
    inicioInscricao: item.acf['inicio-inscricao'],
    fimInscricao: item.acf['fim-inscricao'],
    objeto: item.acf.objeto?.trim() ?? '',
    observacao: item.acf.observacao?.trim() ?? '',
    documentos: item.acf.documentos ?? '',
  };
}
