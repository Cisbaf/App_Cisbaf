# App CISBAF

Aplicativo para Android e iPhone do CISBAF, o Consórcio Intermunicipal de Saúde da Baixada Fluminense. Reúne o que o público procura no [site](https://cisbaf.org.br).

## O que o app faz

- **Banner** com os mesmos destaques da página inicial do site.
- **Notícias**: as mais recentes na tela inicial e a lista completa, com o texto e a galeria de fotos.
- **Processos seletivos**: vigentes e encerrados, com período de inscrição, objeto, observação e documentos.
- **Acesso rápido** aos sistemas do CISBAF, abertos dentro do app.
- **Contato**: endereço, horário, telefones e e-mail.
- **Sem internet**, mostra a última versão guardada das notícias, dos processos e do banner.

O colaborador entra com CPF e senha, vê os próprios dados em **Minha conta** e ganha a área do colaborador na tela inicial. O login fica guardado no cofre do celular. A conta é criada no próprio app, com aceite dos termos (texto ainda provisório). Também dá para criar uma senha nova com CPF e matrícula e excluir a conta em **Minha conta**. Ao sair, o login feito dentro dos sites é apagado; no iPhone ele nem chega a ser guardado.

## Tecnologias

[Expo](https://expo.dev) (SDK 58) com React Native, TypeScript e Expo Router.

## Como rodar

É preciso ter o Node.js (22.13 ou mais novo da linha 22, ou 24.3 em diante) e, no celular, o aplicativo **Expo Go**.

```bash
npm install
npx expo start
```

Leia o QR code com o Expo Go, com o celular na mesma rede do computador. Se não conectar, use `npx expo start --tunnel`.

Para o login, a [API](../CisbafAppBack/) precisa estar ligada no mesmo computador, na porta 8090, e o celular na mesma rede. Sem ela, a parte pública continua funcionando.

## Conferências

```bash
npm test
npx tsc --noEmit
npm run lint
```

Os testes usam amostras guardadas no projeto e não dependem de internet.

## Organização

| Pasta em `src/` | Conteúdo |
|---|---|
| `app/` | Telas; cada arquivo é uma rota |
| `componentes/` | Partes das telas |
| `ganchos/` | Ligação entre as telas e os dados |
| `dados/` | Busca e leitura dos dados do site, cópia offline e testes |

Os botões do acesso rápido ficam em `src/atalhos.ts`, e as cores, em `src/tema.ts`.

## De onde vêm os dados

Tudo é lido do WordPress do CISBAF. O que for publicado no site aparece no app sem atualizar o aplicativo.

| Conteúdo | Origem | Depende de |
|---|---|---|
| Notícias | `/wp-json/wp/v2/posts` | |
| Galeria de fotos | página da notícia | classe `cn-gallery-img` |
| Processos | `/wp-json/wp/v2/cps` | campos `acf` e o grupo `status_cps` |
| Banner | `/wp-json/wp/v2/pages/96` | classe `carousel-slide` |

Se o site mudar um desses nomes, a parte correspondente deixa de aparecer e precisa de ajuste no app.

No navegador (`npm run web`), a galeria não aparece e alguns sites não abrem. Para conferir, use o celular.

---

Desenvolvido por: TI – Setor de Desenvolvimento – CISBAF
