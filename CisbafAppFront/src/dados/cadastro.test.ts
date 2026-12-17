import { cadastrar, conferir, VAZIO, type Formulario } from './cadastro';

const certo: Formulario = {
  nome: 'Maria da Silva',
  setorId: 1,
  matricula: '1234',
  cpf: '529.982.247-25',
  senha: 'segredo123',
  repeticao: 'segredo123',
  aceitouTermos: true,
};

test('formulário preenchido não tem erro', () => {
  expect(conferir(certo)).toEqual({});
});

test('formulário vazio aponta cada campo', () => {
  expect(Object.keys(conferir(VAZIO)).sort()).toEqual(['aceitouTermos', 'cpf', 'matricula', 'nome', 'senha', 'setorId']);
});

test('aponta a senha repetida diferente', () => {
  expect(conferir({ ...certo, repeticao: 'segredo124' })).toEqual({ repeticao: 'As senhas não são iguais' });
});

test('manda os dados para a API, sem a repetição da senha', async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, status: 201, text: async () => '' });

  await cadastrar(certo);

  const [endereco, opcoes] = jest.mocked(globalThis.fetch).mock.calls[0];
  expect(new URL(String(endereco)).pathname).toBe('/api/cadastro');
  const { repeticao, ...esperado } = certo;
  expect(JSON.parse(String(opcoes?.body))).toEqual(esperado);
});

test('a recusa da API traz a mensagem do campo', async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 409, text: async () => '{"erros":{"cpf":"CPF já cadastrado"}}' });

  await expect(cadastrar(certo)).rejects.toMatchObject({ status: 409, erros: { cpf: 'CPF já cadastrado' } });
});
