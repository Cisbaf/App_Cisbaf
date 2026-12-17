import { conferirNovaSenha, excluirConta, trocarSenha } from './conta';

const certo = { cpf: '529.982.247-25', matricula: '1234', senha: 'segredo123', repeticao: 'segredo123' };

const apiAceita = () => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, status: 204, text: async () => '' });
};

function pedidoFeito() {
  const [endereco, opcoes] = jest.mocked(globalThis.fetch).mock.calls[0];
  return { rota: new URL(String(endereco)).pathname, ...opcoes };
}

test('confere a senha nova antes de mandar', () => {
  expect(conferirNovaSenha(certo)).toEqual({});
  expect(conferirNovaSenha({ ...certo, repeticao: 'outra1234' })).toEqual({ repeticao: 'As senhas não são iguais' });
  expect(Object.keys(conferirNovaSenha({ cpf: '', matricula: '', senha: '', repeticao: '' })).sort()).toEqual(['cpf', 'matricula', 'senha']);
});

test('troca a senha sem mandar a repetição', async () => {
  apiAceita();

  await trocarSenha(certo);

  const { rota, method, body } = pedidoFeito();
  expect([method, rota]).toEqual(['POST', '/api/senha']);
  const { repeticao, ...esperado } = certo;
  expect(JSON.parse(String(body))).toEqual(esperado);
});

test('excluir a conta manda o token de quem está logado', async () => {
  apiAceita();

  await excluirConta('abc');

  const { rota, method, headers } = pedidoFeito();
  expect([method, rota]).toEqual(['DELETE', '/api/conta']);
  expect(headers).toEqual({ Authorization: 'Bearer abc' });
});
