import { limparTexto } from './limparTexto';

test('troca a imagem de carregamento preguiçoso pela de verdade', () => {
  const html = limparTexto('<img data-src="https://a/foto.jpg" data-srcset="https://a/p.jpg 300w" src="data:image/svg+xml;base64,AAAA">');
  expect(html).toContain(' src="https://a/foto.jpg"');
  expect(html).not.toContain('base64');
});

test('tira título repetido, menu, ícones e "leia mais", e mantém o texto', () => {
  const html = limparTexto(
    '<div class="elementor-widget-tl-post-title"><h2>Título</h2></div><nav><svg></svg>Início</nav>' +
      '<div class="elementor-widget-text-editor"><p>Texto da notícia</p></div>' +
      '<div class="elementor-widget elementor-widget-shortcode"><div><style>a{}</style>Leia mais</div></div>',
  );
  expect(html).toContain('<p>Texto da notícia</p>');
  for (const sobra of ['Título', 'Início', 'Leia mais', '<svg', '<style']) expect(html).not.toContain(sobra);
});
