import { pedir } from './api';

export type Conta = { nome: string; setor: string | null; matricula: string; cpf: string };

export async function entrar(cpf: string, senha: string) {
  const { token } = await pedir<{ token: string }>('/api/login', { metodo: 'POST', corpo: { cpf, senha } });
  return token;
}

export function buscarConta(token: string) {
  return pedir<Conta>('/api/conta', { token });
}
