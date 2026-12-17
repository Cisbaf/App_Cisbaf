import { pedir } from './api';

export type Conta = { nome: string; setor: string | null; matricula: string; cpf: string };

export async function entrar(cpf: string, senha: string) {
  const { token } = await pedir<{ token: string }>('/api/login', { metodo: 'POST', corpo: { cpf, senha } });
  return token;
}

export function buscarConta(token: string) {
  return pedir<Conta>('/api/conta', { token });
}

export type NovaSenha = { cpf: string; matricula: string; senha: string; repeticao: string };

export function conferirNovaSenha(f: NovaSenha) {
  const erros: Record<string, string> = {};
  if (f.cpf.replace(/\D/g, '').length !== 11) erros.cpf = 'O CPF tem 11 números';
  if (!f.matricula.trim()) erros.matricula = 'Informe a matrícula';
  if (f.senha.length < 8) erros.senha = 'A senha precisa de pelo menos 8 caracteres';
  else if (f.repeticao !== f.senha) erros.repeticao = 'As senhas não são iguais';
  return erros;
}

export function trocarSenha({ repeticao, ...dados }: NovaSenha) {
  return pedir<void>('/api/senha', { metodo: 'POST', corpo: dados });
}

export function excluirConta(token: string) {
  return pedir<void>('/api/conta', { metodo: 'DELETE', token });
}
