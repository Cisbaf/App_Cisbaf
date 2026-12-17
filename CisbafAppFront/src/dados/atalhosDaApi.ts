import AsyncStorage from '@react-native-async-storage/async-storage';

import { CONSORCIO, PUBLICO, type Atalho } from '@/atalhos';

import { pedir } from './api';
import { lerCopia } from './copiaLocal';

export type AtalhoDaApi = {
  titulo: string;
  icone: { ios: string; android: string };
  tela: string | null;
  endereco: string | null;
  grupo: string | null;
  colaborador: boolean;
};

export type Listas = { publico: Atalho[]; consorcio: Atalho[]; colaborador: Atalho[] };

/** O que aparece quando a API nunca respondeu: o público não depende dela. */
export const PADRAO: Listas = { publico: PUBLICO, consorcio: CONSORCIO, colaborador: [] };

const CHAVE_PUBLICO = 'atalhos';
export const CHAVE_COLABORADOR = 'atalhos-colaborador';

function converter(item: AtalhoDaApi): Atalho | null {
  const icone = { ios: item.icone.ios, android: item.icone.android, web: item.icone.android } as Atalho['icone'];
  if (item.tela === 'processos' || item.tela === 'consorcio') {
    return { titulo: item.titulo, icone, tela: `/${item.tela}` };
  }
  if (item.endereco && /^https?:\/\//.test(item.endereco)) {
    return { titulo: item.titulo, icone, endereco: item.endereco };
  }
  // Tela que esta versão do app ainda não tem
  return null;
}

export function separarAtalhos(itens: AtalhoDaApi[]): Listas {
  const de = (filtro: (item: AtalhoDaApi) => boolean) =>
    itens.filter(filtro).map(converter).filter((atalho) => atalho !== null);
  return {
    publico: de((item) => !item.colaborador && item.grupo !== 'consorcio'),
    consorcio: de((item) => item.grupo === 'consorcio'),
    colaborador: de((item) => item.colaborador),
  };
}

export async function carregarAtalhos(token?: string): Promise<Listas> {
  try {
    const itens = await pedir<AtalhoDaApi[]>('/api/atalhos', { token });
    await AsyncStorage.setItem(CHAVE_PUBLICO, JSON.stringify(itens.filter((item) => !item.colaborador)));
    if (token) {
      await AsyncStorage.setItem(CHAVE_COLABORADOR, JSON.stringify(itens.filter((item) => item.colaborador)));
    }
    return separarAtalhos(itens);
  } catch {
    const publicos = await lerCopia<AtalhoDaApi[]>(CHAVE_PUBLICO);
    if (!publicos) return PADRAO;
    const doColaborador = token ? await lerCopia<AtalhoDaApi[]>(CHAVE_COLABORADOR) : undefined;
    return separarAtalhos([...publicos, ...(doColaborador ?? [])]);
  }
}
