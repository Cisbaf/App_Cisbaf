import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = 'sites-a-limpar';

/** "https://site.org/pasta/pagina" vira "https://site.org", que é como o navegador separa o que guarda. */
export function origens(enderecos: (string | null)[]) {
  const achadas = enderecos.map((endereco) => endereco?.match(/^https?:\/\/[^/?#]+/i)?.[0]);
  return [...new Set(achadas.filter((origem) => origem !== undefined))];
}

/** Fica anotado no celular: se o app fechar antes de limpar, limpa na próxima vez. */
export async function marcarLimpeza(enderecos: (string | null)[]) {
  const antes = (await lerLimpeza()) ?? [];
  await AsyncStorage.setItem(CHAVE, JSON.stringify([...new Set([...antes, ...origens(enderecos)])]));
}

/** null: não há o que limpar. */
export async function lerLimpeza(): Promise<string[] | null> {
  const texto = await AsyncStorage.getItem(CHAVE);
  return texto ? JSON.parse(texto) : null;
}

export const limpezaFeita = () => AsyncStorage.removeItem(CHAVE);
