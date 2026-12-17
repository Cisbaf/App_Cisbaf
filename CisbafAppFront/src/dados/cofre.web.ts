import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = 'cisbaf.token';

// O navegador não tem cofre; a versão web só serve para conferir as telas no desenvolvimento
export const lerToken = () => AsyncStorage.getItem(CHAVE);
export const guardarToken = (token: string) => AsyncStorage.setItem(CHAVE, token);
export const apagarToken = () => AsyncStorage.removeItem(CHAVE);
