import { useEffect, useState } from 'react';

import { comCopiaLocal, lerCopia } from '@/dados/copiaLocal';
import { buscarNoticia, buscarNoticias, POR_PAGINA, type Noticia } from '@/dados/noticias';

/** A primeira leva fica guardada no celular, para abrir sem internet. */
const primeiraLeva = () => comCopiaLocal('noticias', () => buscarNoticias());

type Estado =
  | { situacao: 'carregando' }
  | { situacao: 'erro'; mensagem: string }
  | { situacao: 'pronto'; noticias: Noticia[]; salvo: boolean };

/** Liga a tela à buscarNoticias(): carregando, erro ou pronto. */
export function useNoticias() {
  const [estado, setEstado] = useState<Estado>({ situacao: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let saiuDaTela = false;
    primeiraLeva().then(
      ({ dados, salvo }) => {
        if (!saiuDaTela) setEstado({ situacao: 'pronto', noticias: dados, salvo });
      },
      (erro: unknown) => {
        if (saiuDaTela) return;
        console.warn('buscarNoticias falhou:', erro);
        setEstado({ situacao: 'erro', mensagem: String(erro) });
      },
    );
    return () => {
      saiuDaTela = true;
    };
  }, [tentativa]);

  function tentarDeNovo() {
    setEstado({ situacao: 'carregando' });
    setTentativa((n) => n + 1);
  }

  return { estado, tentarDeNovo };
}

const LISTA_VAZIA = { noticias: [] as Noticia[], pagina: 1, carregando: true, erro: false, fim: false, salvo: false };

/** A lista completa, que cresce conforme se rola a tela. */
export function useTodasNoticias() {
  const [estado, setEstado] = useState(LISTA_VAZIA);
  const [tentativa, setTentativa] = useState(0);
  const { pagina } = estado;

  useEffect(() => {
    let saiuDaTela = false;
    const busca = pagina === 1 ? primeiraLeva() : buscarNoticias(pagina).then((dados) => ({ dados, salvo: false }));
    busca.then(
      ({ dados: novas, salvo }) => {
        if (saiuDaTela) return;
        setEstado((e) => {
          // Uma notícia publicada no meio da rolagem empurra as outras: sem isto, uma apareceria duas vezes.
          const jaTem = new Set(e.noticias.map((n) => n.id));
          return { ...e, noticias: [...e.noticias, ...novas.filter((n) => !jaTem.has(n.id))], carregando: false, salvo, fim: !salvo && novas.length < POR_PAGINA };
        });
      },
      (erro: unknown) => {
        console.warn('buscarNoticias falhou:', erro);
        if (!saiuDaTela) setEstado((e) => ({ ...e, carregando: false, erro: true }));
      },
    );
    return () => {
      saiuDaTela = true;
    };
  }, [pagina, tentativa]);

  function carregarMais() {
    setEstado((e) => (e.carregando || e.erro || e.fim || e.salvo ? e : { ...e, pagina: e.pagina + 1, carregando: true }));
  }

  function tentarDeNovo() {
    // Vendo a cópia, recomeça do zero; senão, repete só a leva que falhou.
    setEstado((e) => (e.salvo ? LISTA_VAZIA : { ...e, carregando: true, erro: false }));
    setTentativa((n) => n + 1);
  }

  return { ...estado, carregarMais, tentarDeNovo };
}

/** Sem internet e sem a notícia guardada, serve a que veio na lista (só sem a galeria). */
async function abrir(id: string) {
  try {
    return await comCopiaLocal(`noticia:${id}`, () => buscarNoticia(id));
  } catch (erro) {
    const daLista = (await lerCopia<Noticia[]>('noticias'))?.find((n) => String(n.id) === id);
    if (!daLista) throw erro;
    return { dados: daLista, salvo: true };
  }
}

/** Uma notícia só, para a tela dela: serve também para as antigas, fora da primeira leva. */
export function useNoticia(id: string) {
  const [estado, setEstado] = useState<{ noticia?: Noticia; salvo?: boolean; erro: boolean }>({ erro: false });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let saiuDaTela = false;
    abrir(id).then(
      ({ dados, salvo }) => {
        if (!saiuDaTela) setEstado({ noticia: dados, salvo, erro: false });
      },
      (erro: unknown) => {
        console.warn('buscarNoticia falhou:', erro);
        if (!saiuDaTela) setEstado({ erro: true });
      },
    );
    return () => {
      saiuDaTela = true;
    };
  }, [id, tentativa]);

  function tentarDeNovo() {
    setEstado({ erro: false });
    setTentativa((n) => n + 1);
  }

  return { ...estado, tentarDeNovo };
}
