import { WebView } from 'react-native-webview';

/** Mostra um HTML montado pelo app. Sem JavaScript: é só texto e imagem. */
export function PaginaHtml({ html }: { html: string }) {
  // LOAD_CACHE_ELSE_NETWORK: no Android, as fotos já vistas aparecem sem internet.
  return <WebView source={{ html }} originWhitelist={['*']} javaScriptEnabled={false} cacheMode="LOAD_CACHE_ELSE_NETWORK" />;
}
