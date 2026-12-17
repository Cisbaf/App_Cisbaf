import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Noticia } from '@/dados/noticias';
import { porExtenso } from '@/datas';
import { cores } from '@/tema';

/** O cartão da tela inicial. */
export function CartaoNoticia({ noticia }: { noticia: Noticia }) {
  return (
    <Pressable
      style={({ pressed }) => [estilos.cartao, pressed && { opacity: 0.6 }]}
      onPress={() => router.push({ pathname: '/noticia/[id]', params: { id: String(noticia.id) } })}>
      <Image source={noticia.capa} style={estilos.capa} contentFit="cover" />
      <View style={estilos.texto}>
        <Text style={estilos.titulo} numberOfLines={3}>
          {noticia.titulo}
        </Text>
        <Text style={estilos.data}>{porExtenso(noticia.data)}</Text>
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  cartao: { flexDirection: 'row', gap: 12, backgroundColor: cores.branco, borderRadius: 12, padding: 10, marginBottom: 10, boxShadow: '0 1px 4px rgba(0, 0, 0, 0.08)' },
  capa: { width: 96, height: 72, borderRadius: 8, backgroundColor: cores.linha },
  texto: { flex: 1 },
  titulo: { fontSize: 13, fontWeight: '700', color: cores.texto, lineHeight: 18 },
  data: { fontSize: 11, color: cores.suave, marginTop: 4 },
});
