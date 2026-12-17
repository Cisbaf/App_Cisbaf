import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';

import { useBanners } from '@/ganchos/useBanners';
import { cores } from '@/tema';

const ESPERA = 5000;

export function Carrossel() {
  const banners = useBanners();
  const { width } = useWindowDimensions();
  const rolagem = useRef<ScrollViewInstance>(null);
  const [atual, setAtual] = useState(0);
  const [segurando, setSegurando] = useState(false);

  useEffect(() => {
    if (segurando || banners.length < 2) return;
    const espera = setTimeout(() => rolagem.current?.scrollTo({ x: ((atual + 1) % banners.length) * width }), ESPERA);
    return () => clearTimeout(espera);
  }, [atual, segurando, banners.length, width]);

  if (banners.length === 0) return null;

  return (
    <View style={estilos.fundo}>
      <ScrollView
        ref={rolagem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => setAtual(Math.round(e.nativeEvent.contentOffset.x / width))}
        onScrollBeginDrag={() => setSegurando(true)}
        onScrollEndDrag={() => setSegurando(false)}>
        {banners.map(({ imagem, link }) => (
          <Pressable key={imagem} disabled={!link} onPress={() => link && router.push({ pathname: '/site', params: { endereco: link, titulo: new URL(link).host } })}>
            <Image source={imagem} style={{ width, aspectRatio: 30 / 7 }} contentFit="cover" />
          </Pressable>
        ))}
      </ScrollView>
      <View style={estilos.pontos}>
        {banners.map(({ imagem }, posicao) => (
          <View key={imagem} style={[estilos.ponto, posicao === atual && estilos.pontoAtivo]} />
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  fundo: { backgroundColor: cores.branco },
  pontos: { flexDirection: 'row', justifyContent: 'center', gap: 6, padding: 8 },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#c7ccd4' },
  pontoAtivo: { width: 18, backgroundColor: cores.azul },
});
