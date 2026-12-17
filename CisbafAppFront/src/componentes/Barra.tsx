import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSessao } from '@/ganchos/useSessao';
import { cores, faixa } from '@/tema';

export function Barra() {
  const { sessao } = useSessao();

  return (
    <View>
      <View style={estilos.barra}>
        <Image source={require('@/assets/images/logo-cisbaf.png')} style={estilos.logo} contentFit="contain" accessibilityLabel="Cisbaf" />
        <Pressable style={estilos.entrar} onPress={() => router.push(sessao ? '/conta' : '/entrar')}>
          <Text style={estilos.entrarTexto}>{sessao ? 'Minha conta' : 'Entrar'}</Text>
        </Pressable>
      </View>
      <View style={estilos.faixa}>
        {faixa.map((cor) => (
          <View key={cor} style={{ flex: 1, backgroundColor: cor }} />
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 58, paddingHorizontal: 14, backgroundColor: cores.branco },
  logo: { width: 46, height: 46 },
  entrar: { backgroundColor: cores.azul, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 },
  entrarTexto: { color: cores.branco, fontWeight: '600' },
  faixa: { flexDirection: 'row', height: 3 },
});
