import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AvisoSalvo } from '@/componentes/AvisoSalvo';
import { ItemJornal } from '@/componentes/ItemJornal';
import { useTodasNoticias } from '@/ganchos/useNoticias';
import { cores } from '@/tema';

export default function TelaNoticias() {
  const { noticias, carregando, erro, fim, salvo, carregarMais, tentarDeNovo } = useTodasNoticias();

  return (
    <FlatList
      style={{ backgroundColor: cores.branco }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14 }}
      data={noticias}
      ListHeaderComponent={salvo ? <AvisoSalvo tentarDeNovo={tentarDeNovo} /> : undefined}
      keyExtractor={(noticia) => String(noticia.id)}
      renderItem={({ item, index }) => <ItemJornal noticia={item} destaque={index === 0} />}
      onEndReached={carregarMais}
      onEndReachedThreshold={0.6}
      ListFooterComponent={
        <View style={estilos.rodape}>
          {carregando && <ActivityIndicator color={cores.azul} />}
          {erro && (
            <Pressable onPress={tentarDeNovo}>
              <Text style={estilos.tentar}>Não foi possível carregar. Tentar de novo</Text>
            </Pressable>
          )}
          {fim && <Text style={estilos.fim}>Não há notícias mais antigas.</Text>}
        </View>
      }
    />
  );
}

const estilos = StyleSheet.create({
  rodape: { alignItems: 'center', paddingVertical: 16 },
  tentar: { color: cores.azul, fontWeight: '600', padding: 10 },
  fim: { color: cores.suave, fontSize: 12 },
});
