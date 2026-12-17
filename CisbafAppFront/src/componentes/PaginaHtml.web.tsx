/** No navegador não há WebView; um iframe faz o mesmo papel. */
export function PaginaHtml({ html }: { html: string }) {
  return <iframe title="Notícia" srcDoc={html} sandbox="" style={{ flex: 1, border: 0, width: '100%' }} />;
}
