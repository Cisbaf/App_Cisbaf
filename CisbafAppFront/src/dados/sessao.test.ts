import AsyncStorage from '@react-native-async-storage/async-storage';

import { enderecoDaApi } from './api';
import { apagarToken, lerToken } from './cofre';
import { abrirSessao, encerrarSessao, restaurarSessao } from './sessao';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

jest.mock('expo-secure-store', () => {
  const cofre = new Map<string, string>();
  return {
    getItemAsync: async (chave: string) => cofre.get(chave) ?? null,
    setItemAsync: async (chave: string, valor: string) => void cofre.set(chave, valor),
    deleteItemAsync: async (chave: string) => void cofre.delete(chave),
  };
});

const conta = { nome: 'Maria', setor: 'TI', matricula: '1234', cpf: '***.982.247-**' };

/** Faz o papel da API: cada rota responde o que o teste mandar. */
function apiResponde(rotas: Record<string, [number, unknown]>) {
  globalThis.fetch = jest.fn().mockImplementation(async (endereco: string) => {
    const [status, corpo] = rotas[new URL(endereco).pathname];
    return { ok: status < 400, status, text: async () => JSON.stringify(corpo) };
  });
}

const apiNormal = () => apiResponde({ '/api/login': [200, { token: 'abc' }], '/api/conta': [200, conta] });

const semInternet = () => {
  globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
};

beforeEach(async () => {
  await apagarToken();
  await AsyncStorage.clear();
  jest.useRealTimers();
});

test('entra, guarda o token no cofre e manda o token para buscar a conta', async () => {
  apiNormal();

  await expect(abrirSessao('529.982.247-25', 'segredo123')).resolves.toEqual({ token: 'abc', conta });

  expect(await lerToken()).toBe('abc');
  const [, opcoes] = jest.mocked(globalThis.fetch).mock.calls[1];
  expect(opcoes?.headers).toEqual({ Authorization: 'Bearer abc' });
});

test('senha errada devolve a mensagem da API e não guarda nada', async () => {
  apiResponde({ '/api/login': [401, { erros: { login: 'CPF ou senha incorretos' } }] });

  await expect(abrirSessao('52998224725', 'errada123')).rejects.toThrow('CPF ou senha incorretos');
  expect(await lerToken()).toBeNull();
});

test('sem internet ao entrar avisa que não há conexão', async () => {
  semInternet();

  await expect(abrirSessao('52998224725', 'segredo123')).rejects.toThrow('Sem conexão com o servidor.');
});

test('ao reabrir o app continua logado', async () => {
  apiNormal();
  await abrirSessao('52998224725', 'segredo123');

  await expect(restaurarSessao()).resolves.toEqual({ token: 'abc', conta });
});

test('sem internet continua logado com os dados guardados', async () => {
  apiNormal();
  await abrirSessao('52998224725', 'segredo123');
  semInternet();

  await expect(restaurarSessao()).resolves.toEqual({ token: 'abc', conta });
});

test('token recusado pela API faz sair', async () => {
  apiNormal();
  await abrirSessao('52998224725', 'segredo123');
  apiResponde({ '/api/conta': [401, undefined] });

  await expect(restaurarSessao()).resolves.toBeNull();
  expect(await lerToken()).toBeNull();
  expect(await AsyncStorage.getItem('conta')).toBeNull();
});

test('sair apaga o que é da conta e anota os sites a limpar', async () => {
  apiNormal();
  await abrirSessao('52998224725', 'segredo123');
  await AsyncStorage.setItem('atalhos-colaborador', '[{"endereco":"https://interno.exemplo.org/painel"}]');

  await encerrarSessao();

  expect(await lerToken()).toBeNull();
  expect(await AsyncStorage.getAllKeys()).toEqual(['sites-a-limpar']);
  expect(await AsyncStorage.getItem('sites-a-limpar')).toBe('["https://interno.exemplo.org"]');
});

test('o endereço da API vem do computador do Expo, ou do que for fixado', () => {
  expect(enderecoDaApi(undefined, '192.168.0.10:8081')).toBe('http://192.168.0.10:8090');
  expect(enderecoDaApi('https://api.exemplo.org/', '192.168.0.10:8081')).toBe('https://api.exemplo.org');
});
