import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cores } from '@/tema';

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={estilos.secao}>
      <Text style={estilos.titulo}>{titulo}</Text>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  secao: { paddingHorizontal: 14, paddingTop: 18 },
  titulo: { fontSize: 17, fontWeight: '700', color: cores.azul, textTransform: 'uppercase', borderLeftWidth: 4, borderLeftColor: cores.azul, paddingLeft: 10, marginBottom: 12 },
});
