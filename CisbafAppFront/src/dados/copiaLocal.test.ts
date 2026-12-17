import AsyncStorage from '@react-native-async-storage/async-storage';

import { comCopiaLocal } from './copiaLocal';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const semInternet = async (): Promise<string[]> => {
  throw new Error('sem internet');
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

test('quando a busca dá certo, devolve o que veio do site', async () => {
  await expect(comCopiaLocal('noticias', async () => ['nova'])).resolves.toEqual({ dados: ['nova'], salvo: false });
});

test('sem internet, devolve a última cópia e avisa que é salva', async () => {
  await comCopiaLocal('noticias', async () => ['guardada']);
  await expect(comCopiaLocal('noticias', semInternet)).resolves.toEqual({ dados: ['guardada'], salvo: true });
});

test('uma busca com erro não apaga a cópia boa', async () => {
  await comCopiaLocal('noticias', async () => ['boa']);
  await comCopiaLocal('noticias', semInternet);
  await expect(comCopiaLocal('noticias', semInternet)).resolves.toMatchObject({ dados: ['boa'] });
});

test('quando o site volta, a cópia é atualizada', async () => {
  await comCopiaLocal('noticias', async () => ['velha']);
  await comCopiaLocal('noticias', async () => ['nova']);
  await expect(comCopiaLocal('noticias', semInternet)).resolves.toMatchObject({ dados: ['nova'] });
});

test('sem internet e sem cópia, o erro aparece', async () => {
  await expect(comCopiaLocal('noticias', semInternet)).rejects.toThrow('sem internet');
});

test('não conseguir guardar não atrapalha', async () => {
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('celular cheio'));
  await expect(comCopiaLocal('noticias', async () => ['nova'])).resolves.toEqual({ dados: ['nova'], salvo: false });
});
