import { Platform } from 'react-native';

export const cores = {
  azul: '#1a4a8e',
  azulClaro: '#eef4fd',
  texto: '#333333',
  suave: '#6b7280',
  linha: '#e5e7eb',
  fundo: '#f7f8fa',
  branco: '#ffffff',
};

/** A letra das manchetes: a serifada que já vem no aparelho. */
export const serifa = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

/** A faixa sob a barra do topo. */
export const faixa = ['#a3262a', '#d9822b', '#e9d22b'];
