# Painel do administrador

Site para o administrador do CISBAF: ver os cadastrados e banir, cuidar dos setores e editar os botões do app. Feito com Vite, React e TypeScript.

## Como rodar

É preciso ter o Node.js 24 e a [API](../CisbafAppBack/) ligada na porta 8090.

```bash
npm install
npm run dev
```

Abra `http://localhost:5173` e entre com o CPF e a senha de um administrador. Conta comum não entra.

O painel repassa os pedidos `/api` para a API. Se ela estiver em outro lugar, informe em `API_URL`.

## Conferências

```bash
npm test
npm run build
```

## Para publicar

`npm run build` gera a pasta `dist/`. Sirva esses arquivos no mesmo endereço da API, com HTTPS, repassando `/api` para ela.
