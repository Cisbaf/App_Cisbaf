import * as SecureStore from 'expo-secure-store';

const CHAVE = 'cisbaf.token';

// Keychain no iPhone, Keystore no Android
export const lerToken = () => SecureStore.getItemAsync(CHAVE);
export const guardarToken = (token: string) => SecureStore.setItemAsync(CHAVE, token);
export const apagarToken = () => SecureStore.deleteItemAsync(CHAVE);
