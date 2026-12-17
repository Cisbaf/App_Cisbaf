import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { cores } from '@/tema';

export default function Moldura() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTintColor: cores.azul, headerTitleStyle: { fontWeight: '700' } }}>
        <Stack.Screen name="index" options={{ headerShown: false, title: 'CISBAF' }} />
        <Stack.Screen name="noticias" options={{ title: 'Notícias' }} />
        <Stack.Screen name="noticia/[id]" options={{ title: 'Notícia' }} />
        <Stack.Screen name="processos" options={{ title: 'Processos Seletivos' }} />
        <Stack.Screen name="processo/[id]" options={{ title: 'Processo' }} />
        <Stack.Screen name="consorcio" options={{ title: 'O Consórcio' }} />
        <Stack.Screen name="site" options={{ title: '' }} />
      </Stack>
    </>
  );
}
