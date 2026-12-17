import { DomUtils, parseDocument } from 'htmlparser2';

const PALAVRA = /[A-Za-zÀ-ÖØ-öø-ÿ0-9]+/g;
const SIGLAS = ['CISBAF', 'SAMU', 'SUS', 'UPA', 'NEP'];

/** Os parágrafos do texto, sem o HTML. */
function paragrafos(html: string) {
  return DomUtils.findAll((e) => e.name === 'p' || e.name === 'li', parseDocument(html).children)
    .map((e) => DomUtils.textContent(e).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/** A primeira frase longa da notícia, cortada para caber na lista. */
export function resumo(html: string, maximo = 140) {
  const primeiro = paragrafos(html).find((p) => p.length >= 60) ?? '';
  if (primeiro.length <= maximo) return primeiro;
  return `${primeiro.slice(0, primeiro.lastIndexOf(' ', maximo)).replace(/[,;:.]+$/, '')}…`;
}

/**
 * O site manda o título TODO EM MAIÚSCULAS. Para parecer manchete de jornal, cada palavra é escrita
 * como aparece no meio das frases do próprio texto, o que preserva nomes e siglas.
 */
export function manchete(titulo: string, html: string) {
  if (titulo !== titulo.toUpperCase()) return titulo;

  const noMeio = new Map<string, Map<string, number>>();
  for (const paragrafo of paragrafos(html)) {
    if (paragrafo === paragrafo.toUpperCase()) continue;
    for (const achado of paragrafo.matchAll(PALAVRA)) {
      const antes = paragrafo.slice(0, achado.index).trimEnd();
      if (antes === '' || /[.!?:“"(]$/.test(antes)) continue; // começo de frase não diz se é nome
      const chave = achado[0].toUpperCase();
      const formas = noMeio.get(chave) ?? new Map<string, number>();
      noMeio.set(chave, formas.set(achado[0], (formas.get(achado[0]) ?? 0) + 1));
    }
  }

  const escrito = titulo.replace(PALAVRA, (palavra) => {
    const formas = noMeio.get(palavra);
    if (formas) return [...formas].sort((a, b) => b[1] - a[1])[0][0];
    const sigla = SIGLAS.includes(palavra) || /^[IVX]+$/.test(palavra) || !/[AEIOUÀ-Ü]/.test(palavra);
    return sigla ? palavra : palavra.toLowerCase();
  });
  return escrito.charAt(0).toUpperCase() + escrito.slice(1);
}
