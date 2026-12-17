import AsyncStorage from '@react-native-async-storage/async-storage';

/** salvo: true quando os dados vieram da cópia do celular, e não do site. */
export type Resultado<T> = { dados: T; salvo: boolean };

/** Busca e guarda o resultado. Se a busca falhar, devolve o que estava guardado; sem cópia, o erro segue. */
export async function comCopiaLocal<T>(chave: string, buscar: () => Promise<T>): Promise<Resultado<T>> {
  try {
    const dados = await buscar();
    await guardar(chave, dados);
    return { dados, salvo: false };
  } catch (erro) {
    const copia = await lerCopia<T>(chave);
    if (copia === undefined) throw erro;
    console.warn(`usando a cópia de ${chave}:`, erro);
    return { dados: copia, salvo: true };
  }
}

export async function lerCopia<T>(chave: string): Promise<T | undefined> {
  try {
    const texto = await AsyncStorage.getItem(chave);
    return texto === null ? undefined : (JSON.parse(texto) as T);
  } catch {
    return undefined;
  }
}

/** Não conseguir guardar (celular cheio, por exemplo) não pode atrapalhar quem está lendo. */
async function guardar(chave: string, dados: unknown) {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(dados));
  } catch (erro) {
    console.warn(`não consegui guardar ${chave}:`, erro);
  }
}
