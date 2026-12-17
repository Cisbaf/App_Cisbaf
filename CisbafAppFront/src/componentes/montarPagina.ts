import { limparTexto } from '@/componentes/limparTexto';
import { manchete } from '@/componentes/manchete';
import type { Noticia } from '@/dados/noticias';
import { cores } from '@/tema';

const escapar = (texto: string) => texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Monta a página da notícia, com cara de jornal: manchete, foto larga, assinatura e texto. */
export function montarPagina(noticia: Noticia, data: string) {
  // As notícias antigas repetem a capa dentro do texto, às vezes em outro tamanho: fica só a do topo.
  const capa = noticia.capa?.replace(/(-\d+x\d+)?\.\w+$/, '');
  const texto = limparTexto(noticia.texto).replace(/<img\b[^>]*>/g, (tag) => (capa && tag.includes(capa) ? '' : tag));
  const galeria = (noticia.fotos ?? []).map((foto) => `<img class="larga" src="${escapar(foto)}" alt="">`).join('');
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body{margin:0;padding:22px 18px 40px;font-family:Georgia,'Noto Serif',serif;font-size:18px;line-height:1.65;color:#121212;background:#fff;overflow-wrap:break-word}
  h1{font-size:28px;line-height:1.2;letter-spacing:-.2px;margin:0 0 18px}
  p,li,span{font-family:inherit!important;font-size:inherit!important;line-height:inherit!important;text-align:left!important}
  img,video,iframe,figure{max-width:100%!important;margin-left:0;margin-right:0}
  img{height:auto!important}
  .larga{display:block;width:calc(100% + 36px);max-width:none!important;margin:0 -18px 10px}
  .assinatura{font-family:sans-serif;font-size:13px;color:#727272;border-bottom:1px solid #e2e2e2;padding-bottom:14px;margin:0 0 22px}
  .assinatura b{color:#121212}
  h2{font-family:sans-serif;font-size:13px;letter-spacing:1px;text-transform:uppercase;border-top:1px solid #121212;padding-top:10px;margin:34px 0 16px}
  a{color:${cores.azul}}
</style></head><body>
<h1>${escapar(manchete(noticia.titulo, texto))}</h1>
${noticia.capa ? `<img class="larga" src="${escapar(noticia.capa)}" alt="">` : ''}
<div class="assinatura">Por <b>CISBAF</b> · ${data}</div>
${texto}
${galeria ? `<h2>Galeria de fotos</h2>${galeria}` : ''}
</body></html>`;
}
