import { pedir } from './api';

export type Setor = { id: number; nome: string };

export type Formulario = {
  nome: string;
  setorId: number | null;
  matricula: string;
  cpf: string;
  senha: string;
  repeticao: string;
  aceitouTermos: boolean;
};

export type Erros = Record<string, string>;

export const VAZIO: Formulario = { nome: '', setorId: null, matricula: '', cpf: '', senha: '', repeticao: '', aceitouTermos: false };

export function buscarSetores() {
  return pedir<Setor[]>('/api/setores');
}

/** Só o que dá para ver sem a API. Dígito do CPF, repetidos e o resto é ela quem confere. */
export function conferir(f: Formulario): Erros {
  const erros: Erros = {};
  if (!f.nome.trim()) erros.nome = 'Informe o nome';
  if (f.setorId === null) erros.setorId = 'Escolha o setor';
  if (!f.matricula.trim()) erros.matricula = 'Informe a matrícula';
  if (f.cpf.replace(/\D/g, '').length !== 11) erros.cpf = 'O CPF tem 11 números';
  if (f.senha.length < 8) erros.senha = 'A senha precisa de pelo menos 8 caracteres';
  else if (f.repeticao !== f.senha) erros.repeticao = 'As senhas não são iguais';
  if (!f.aceitouTermos) erros.aceitouTermos = 'É preciso aceitar os termos';
  return erros;
}

export function cadastrar({ repeticao, ...dados }: Formulario) {
  return pedir<void>('/api/cadastro', { metodo: 'POST', corpo: dados });
}
