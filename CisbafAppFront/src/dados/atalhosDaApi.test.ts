import AsyncStorage from '@react-native-async-storage/async-storage';

import { carregarAtalhos, PADRAO, separarAtalhos, type AtalhoDaApi } from './atalhosDaApi';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

function item(titulo: string, mudancas: Partial<AtalhoDaApi> = {}): AtalhoDaApi {
  return {
    titulo,
    icone: { ios: 'doc', android: 'description' },
    tela: null,
    endereco: 'https://exemplo.org/',
    grupo: null,
    colaborador: false,
    ...mudancas,
  };
}

const lista = [
  item('Processos', { tela: 'processos', endereco: null }),
  item('Quem somos', { grupo: 'consorcio' }),
  item('Sistema interno', { colaborador: true }),
];

const titulos = (atalhos: { titulo: string }[]) => atalhos.map((a) => a.titulo);

function apiResponde(corpo: unknown) {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, text: async () => JSON.stringify(corpo) });
}

const semInternet = () => {
  globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
};

beforeEach(() => AsyncStorage.clear());

test('separa público, consórcio e colaborador', () => {
  const listas = separarAtalhos(lista);

  expect(titulos(listas.publico)).toEqual(['Processos']);
  expect(listas.publico[0]).toMatchObject({ tela: '/processos' });
  expect(titulos(listas.consorcio)).toEqual(['Quem somos']);
  expect(titulos(listas.colaborador)).toEqual(['Sistema interno']);
});

test('ignora tela desconhecida e endereço que não é da web', () => {
  const listas = separarAtalhos([item('Tela nova', { tela: 'avisos', endereco: null }), item('Estranho', { endereco: 'app://site' })]);

  expect(listas.publico).toEqual([]);
});

test('sem a API e sem cópia, o público vê a lista que já vem no app', async () => {
  semInternet();

  await expect(carregarAtalhos()).resolves.toEqual(PADRAO);
});

test('sem a API usa a cópia, e os do colaborador só com login', async () => {
  apiResponde(lista);
  await carregarAtalhos('abc');
  semInternet();

  expect(titulos((await carregarAtalhos('abc')).colaborador)).toEqual(['Sistema interno']);
  expect((await carregarAtalhos()).colaborador).toEqual([]);
});
