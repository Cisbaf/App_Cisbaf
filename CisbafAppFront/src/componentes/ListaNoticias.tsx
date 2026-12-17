import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AvisoSalvo } from '@/componentes/AvisoSalvo';
import { CartaoNoticia } from '@/componentes/CartaoNoticia';
import { useNoticias } from '@/ganchos/useNoticias';
import { cores } from '@/tema';

/** Sem limite, mostra todas as que vieram. */
export function ListaNoticias({ limite }: { limite?: number }) {
  const { estado, tentarDeNovo } = useNoticias();

  if (estado.situacao === 'carregando') return <ActivityIndicator color={cores.azul} style={estilos.carregando} />;

  if (estado.situacao === 'erro') {
    return (
      <View style={estilos.erro}>
        <Text>Não foi possível carregar as notícias.</Text>
        {__DEV__ && <Text style={estilos.detalhe}>{estado.mensagem}</Text>}
        <Pressable style={estilos.botao} onPress={tentarDeNovo}>
          <Text style={estilos.botaoTexto}>Tentar de novo</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View>
      {estado.salvo && <AvisoSalvo tentarDeNovo={tentarDeNovo} />}
      {estado.noticias.slice(0, limite).map((noticia) => (
        <CartaoNoticia key={noticia.id} noticia={noticia} />
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  carregando: { paddingVertical: 32 },
  erro: { alignItems: 'center', gap: 10, paddingVertical: 20 },
  detalhe: { fontSize: 12, color: cores.suave, textAlign: 'center' },
  botao: { borderWidth: 1.5, borderColor: cores.azul, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  botaoTexto: { color: cores.azul, fontWeight: '600' },
});
