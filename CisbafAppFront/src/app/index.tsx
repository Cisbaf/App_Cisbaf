import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PUBLICO } from '@/atalhos';
import { Barra } from '@/componentes/Barra';
import { Carrossel } from '@/componentes/Carrossel';
import { Contato } from '@/componentes/Contato';
import { GradeAtalhos } from '@/componentes/GradeAtalhos';
import { ListaNoticias } from '@/componentes/ListaNoticias';
import { Rodape } from '@/componentes/Rodape';
import { Secao } from '@/componentes/Secao';
import { cores } from '@/tema';

export default function TelaInicial() {
  return (
    <SafeAreaView edges={['top']} style={estilos.area}>
      <Barra />
      <ScrollView style={estilos.rolagem}>
        <Carrossel />
        <Secao titulo="Notícias">
          <ListaNoticias limite={4} />
          <Pressable style={({ pressed }) => [estilos.verTodas, pressed && { opacity: 0.6 }]} onPress={() => router.push('/noticias')}>
            <Text style={estilos.verTodasTexto}>Ver todas as notícias</Text>
          </Pressable>
        </Secao>
        <Secao titulo="Acesso rápido">
          <GradeAtalhos atalhos={PUBLICO} />
        </Secao>
        <Secao titulo="Contato">
          <Contato />
        </Secao>
        <Rodape />
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  area: { flex: 1, backgroundColor: cores.branco },
  rolagem: { backgroundColor: cores.fundo },
  verTodas: { alignItems: 'center', borderWidth: 1.5, borderColor: cores.azul, borderRadius: 10, padding: 11 },
  verTodasTexto: { color: cores.azul, fontWeight: '600' },
});
