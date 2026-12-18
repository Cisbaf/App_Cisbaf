import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { cores } from '@/tema';

export function Site({ endereco }: { endereco: string }) {
  // Só <WebView> dá erro de tipo: o padrão da biblioteca é undefined.
  const pagina = useRef<WebView<object>>(null);
  const [podeVoltar, setPodeVoltar] = useState(false);

  useEffect(() => {
    if (!podeVoltar) return;
    const ouvinte = BackHandler.addEventListener('hardwareBackPress', () => {
      pagina.current?.goBack();
      return true;
    });
    return () => ouvinte.remove();
  }, [podeVoltar]);

  return (
    <WebView
      ref={pagina}
      source={{ uri: endereco }}
      // No iPhone não há como apagar depois, então o login do site não é guardado.
      // No Android NÃO ligar: lá o incognito apaga todos os cookies a cada abertura.
      incognito={Platform.OS === 'ios'}
      onNavigationStateChange={(navegacao) => setPodeVoltar(navegacao.canGoBack)}
      // Sem isto, no Android um link "abrir em nova aba" sai do app.
      setSupportMultipleWindows={false}
      downloadingMessage="Baixando… o arquivo vai para a pasta Downloads."
      lackPermissionToDownloadMessage="Sem permissão para salvar o arquivo."
      startInLoadingState
      renderLoading={() => <ActivityIndicator color={cores.azul} style={estilos.cobre} />}
      renderError={(_, codigo, descricao) => (
        <View style={estilos.cobre}>
          <Text>Não foi possível abrir o site.</Text>
          {__DEV__ && (
            <Text style={estilos.detalhe}>
              {codigo} {descricao}
            </Text>
          )}
          <Pressable onPress={() => pagina.current?.reload()}>
            <Text style={estilos.tentar}>Tentar de novo</Text>
          </Pressable>
        </View>
      )}
    />
  );
}

const estilos = StyleSheet.create({
  cobre: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20, backgroundColor: cores.branco },
  detalhe: { fontSize: 12, color: cores.suave, textAlign: 'center' },
  tentar: { color: cores.azul, fontWeight: '600', padding: 10 },
});
