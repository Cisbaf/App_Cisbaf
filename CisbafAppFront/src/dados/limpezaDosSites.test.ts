import AsyncStorage from '@react-native-async-storage/async-storage';

import { lerLimpeza, limpezaFeita, marcarLimpeza, origens } from './limpezaDosSites';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(() => AsyncStorage.clear());

test('separa o endereço de cada site, sem repetir', () => {
  expect(origens(['https://um.exemplo.org/painel', 'https://um.exemplo.org/?a=1', 'http://dois.exemplo.org:8080', null, 'app://tela'])).toEqual([
    'https://um.exemplo.org',
    'http://dois.exemplo.org:8080',
  ]);
});

test('a limpeza fica anotada até ser feita, juntando o que já estava pendente', async () => {
  await expect(lerLimpeza()).resolves.toBeNull();

  await marcarLimpeza(['https://um.exemplo.org/a']);
  await marcarLimpeza(['https://dois.exemplo.org/b']);
  await expect(lerLimpeza()).resolves.toEqual(['https://um.exemplo.org', 'https://dois.exemplo.org']);

  await limpezaFeita();
  await expect(lerLimpeza()).resolves.toBeNull();
});
