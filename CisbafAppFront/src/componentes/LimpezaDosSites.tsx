import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { lerLimpeza, limpezaFeita } from '@/dados/limpezaDosSites';
import { useSessao } from '@/ganchos/useSessao';

const APAGAR = '<script>localStorage.clear(); indexedDB.databases?.().then((bancos) => bancos.forEach((b) => indexedDB.deleteDatabase(b.name)));</script>';

/**
 * Depois de sair, apaga no Android o login feito dentro dos sites.
 * Não mostra nada: abre páginas vazias invisíveis "no endereço" de cada site.
 * O incognito apaga todos os cookies; a página vazia apaga o resto daquele endereço.
 */
export function LimpezaDosSites() {
  const { carregando, sessao } = useSessao();
  const [fila, setFila] = useState<string[]>([]);

  useEffect(() => {
    if (Platform.OS !== 'android' || carregando || sessao) return;
    lerLimpeza().then((pendentes) => {
      if (!pendentes) return;
      // Sem endereço nenhum ainda é preciso abrir uma página, para os cookies
      setFila(pendentes.length > 0 ? pendentes : ['https://localhost']);
    });
  }, [carregando, sessao]);

  if (fila.length === 0) return null;

  function proxima() {
    if (fila.length === 1) limpezaFeita();
    setFila(fila.slice(1));
  }

  return (
    <View style={estilos.escondido} pointerEvents="none">
      <WebView key={fila[0]} incognito source={{ html: APAGAR, baseUrl: fila[0] }} onLoadEnd={proxima} />
    </View>
  );
}

const estilos = StyleSheet.create({
  escondido: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
