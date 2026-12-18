import AsyncStorage from '@react-native-async-storage/async-storage';

import { ErroDaApi } from './api';
import { CHAVE_COLABORADOR, type AtalhoDaApi } from './atalhosDaApi';
import { apagarToken, guardarToken, lerToken } from './cofre';
import { buscarConta, entrar, type Conta } from './conta';
import { lerCopia } from './copiaLocal';
import { marcarLimpeza } from './limpezaDosSites';

export type Sessao = { token: string; conta: Conta };

const CHAVE_CONTA = 'conta';

export async function abrirSessao(cpf: string, senha: string): Promise<Sessao> {
  const token = await entrar(cpf, senha);
  const conta = await buscarConta(token);
  await guardarToken(token);
  await AsyncStorage.setItem(CHAVE_CONTA, JSON.stringify(conta));
  return { token, conta };
}

/** Ao abrir o app. Sem internet continua logado com a cópia; se a API recusar o token, sai. */
export async function restaurarSessao(): Promise<Sessao | null> {
  const token = await lerToken();
  if (!token) return null;
  try {
    const conta = await buscarConta(token);
    await AsyncStorage.setItem(CHAVE_CONTA, JSON.stringify(conta));
    return { token, conta };
  } catch (erro) {
    // Token vencido, senha trocada, conta excluída ou banida
    if (erro instanceof ErroDaApi && erro.status === 401) {
      await encerrarSessao();
      return null;
    }
    const conta = await lerCopia<Conta>(CHAVE_CONTA);
    return conta ? { token, conta } : null;
  }
}

export async function encerrarSessao() {
  await apagarToken();
  const doColaborador = await lerCopia<AtalhoDaApi[]>(CHAVE_COLABORADOR);
  await marcarLimpeza((doColaborador ?? []).map((atalho) => atalho.endereco));
  await AsyncStorage.multiRemove([CHAVE_CONTA, CHAVE_COLABORADOR]);
}
