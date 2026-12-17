import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { manchete, resumo } from '@/componentes/manchete';
import type { Noticia } from '@/dados/noticias';
import { porExtenso } from '@/datas';
import { cores, serifa } from '@/tema';

/** Uma notícia na lista, como num jornal. A de destaque leva foto larga e um resumo. */
export function ItemJornal({ noticia, destaque = false }: { noticia: Noticia; destaque?: boolean }) {
  const titulo = useMemo(() => manchete(noticia.titulo, noticia.texto), [noticia]);
  const chamada = useMemo(() => (destaque ? resumo(noticia.texto) : ''), [noticia, destaque]);
  const abrir = () => router.push({ pathname: '/noticia/[id]', params: { id: String(noticia.id) } });

  if (destaque) {
    return (
      <Pressable style={({ pressed }) => [estilos.destaque, pressed && estilos.apertado]} onPress={abrir}>
        {noticia.capa && <Image source={noticia.capa} style={estilos.fotoLarga} contentFit="cover" />}
        <Text style={estilos.tituloGrande}>{titulo}</Text>
        {chamada !== '' && <Text style={estilos.chamada}>{chamada}</Text>}
        <Text style={estilos.data}>{porExtenso(noticia.data)}</Text>
      </Pressable>
    );
  }

  return (
    <Pressable style={({ pressed }) => [estilos.linha, pressed && estilos.apertado]} onPress={abrir}>
      <View style={estilos.texto}>
        <Text style={estilos.titulo} numberOfLines={4}>
          {titulo}
        </Text>
        <Text style={estilos.data}>{porExtenso(noticia.data)}</Text>
      </View>
      {noticia.capa && <Image source={noticia.capa} style={estilos.miniatura} contentFit="cover" />}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  apertado: { opacity: 0.6 },
  destaque: { paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: cores.linha },
  fotoLarga: { width: '100%', aspectRatio: 16 / 10, marginBottom: 12, backgroundColor: cores.linha },
  tituloGrande: { fontFamily: serifa, fontSize: 23, lineHeight: 29, fontWeight: '700', color: '#121212' },
  chamada: { fontFamily: serifa, fontSize: 15, lineHeight: 22, color: '#5a5a5a', marginTop: 8 },
  linha: { flexDirection: 'row', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: cores.linha },
  texto: { flex: 1 },
  titulo: { fontFamily: serifa, fontSize: 16, lineHeight: 22, fontWeight: '700', color: '#121212' },
  miniatura: { width: 88, height: 88, backgroundColor: cores.linha },
  data: { fontSize: 11, color: cores.suave, marginTop: 8, textTransform: 'uppercase', letterSpacing: 0.4 },
});
