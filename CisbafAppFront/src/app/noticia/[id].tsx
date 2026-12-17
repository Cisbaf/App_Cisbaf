import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AvisoSalvo } from '@/componentes/AvisoSalvo';
import { montarPagina } from '@/componentes/montarPagina';
import { PaginaHtml } from '@/componentes/PaginaHtml';
import { porExtenso } from '@/datas';
import { useNoticia } from '@/ganchos/useNoticias';
import { cores } from '@/tema';

export default function TelaNoticia() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { noticia, salvo, erro, tentarDeNovo } = useNoticia(id);

  if (erro) {
    return (
      <View style={estilos.centro}>
        <Text>Não foi possível abrir a notícia.</Text>
        <Pressable onPress={tentarDeNovo}>
          <Text style={estilos.tentar}>Tentar de novo</Text>
        </Pressable>
      </View>
    );
  }
  if (!noticia) return <ActivityIndicator color={cores.azul} style={estilos.centro} />;

  return (
    <View style={estilos.tela}>
      {salvo && <AvisoSalvo tentarDeNovo={tentarDeNovo} />}
      <PaginaHtml html={montarPagina(noticia, porExtenso(noticia.data))} />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  tentar: { color: cores.azul, fontWeight: '600', padding: 10 },
});
