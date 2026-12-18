import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LimpezaDosSites } from '@/componentes/LimpezaDosSites';
import { ProvedorDeSessao } from '@/ganchos/useSessao';
import { cores } from '@/tema';

export default function Moldura() {
  return (
    <ProvedorDeSessao>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTintColor: cores.azul, headerTitleStyle: { fontWeight: '700' } }}>
        <Stack.Screen name="index" options={{ headerShown: false, title: 'CISBAF' }} />
        <Stack.Screen name="noticias" options={{ title: 'Notícias' }} />
        <Stack.Screen name="noticia/[id]" options={{ title: 'Notícia' }} />
        <Stack.Screen name="processos" options={{ title: 'Processos Seletivos' }} />
        <Stack.Screen name="processo/[id]" options={{ title: 'Processo' }} />
        <Stack.Screen name="consorcio" options={{ title: 'O Consórcio' }} />
        <Stack.Screen name="entrar" options={{ title: 'Entrar' }} />
        <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
        <Stack.Screen name="senha" options={{ title: 'Nova senha' }} />
        <Stack.Screen name="termos" options={{ title: 'Termos e privacidade' }} />
        <Stack.Screen name="conta" options={{ title: 'Minha conta' }} />
        <Stack.Screen name="site" options={{ title: '' }} />
      </Stack>
      <LimpezaDosSites />
    </ProvedorDeSessao>
  );
}
