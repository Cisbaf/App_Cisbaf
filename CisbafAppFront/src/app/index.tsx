import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Barra } from '@/componentes/Barra';
import { cores } from '@/tema';

export default function TelaInicial() {
  return (
    <SafeAreaView edges={['top']} style={estilos.area}>
      <Barra />
      <ScrollView style={estilos.rolagem} />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  area: { flex: 1, backgroundColor: cores.branco },
  rolagem: { backgroundColor: cores.fundo },
});
