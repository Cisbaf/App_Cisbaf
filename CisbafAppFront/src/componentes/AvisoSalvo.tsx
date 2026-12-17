import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cores } from '@/tema';

export function AvisoSalvo({ tentarDeNovo }: { tentarDeNovo: () => void }) {
  return (
    <View style={estilos.aviso}>
      <Text style={estilos.texto}>Sem conexão com o site. Mostrando o que ficou salvo.</Text>
      <Pressable onPress={tentarDeNovo}>
        <Text style={estilos.tentar}>Tentar de novo</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: { backgroundColor: '#fff4d6', borderRadius: 8, padding: 10, marginBottom: 10, gap: 4 },
  texto: { fontSize: 12 },
  tentar: { fontSize: 13, color: cores.azul, fontWeight: '600', paddingVertical: 4 },
});
