# Configuração: o que está no repositório e o que fica de fora

Este repositório é público. Senhas, chaves e endereços de sistemas internos **não entram nele**.

## O que está aqui

- O código do app e da API, com os testes.
- O modelo da configuração: [`CisbafAppBack/local.exemplo.yml`](CisbafAppBack/local.exemplo.yml), sem valores reais.
- Os botões do acesso rápido que são públicos.

## O que fica de fora

| O quê | Onde fica | Para que serve |
|---|---|---|
| Porta, usuário e senha do banco (`DB_PORT`, `DB_USER`, `DB_PASSWORD`) | `config/local.yml` | A API conectar no MySQL |
| Chave dos tokens (`JWT_SECRET`) | `config/local.yml` | Assinar o login. Quem a tiver consegue entrar como qualquer pessoa |
| CPF e senha do primeiro administrador (`ADMIN_CPF`, `ADMIN_SENHA`) | `config/local.yml` ou variável de ambiente | Criar o administrador na primeira subida |
| Endereços dos botões do colaborador (Sistema SAMU 192, Troca de Plantão, Espaço do Servidor, Fale Conosco RH, Combate ao Assédio) | `config/local.yml` | Carregar esses botões no banco |
| Documentos de planejamento | Com a equipe de TI | |

## Como montar o arquivo no servidor

1. Na pasta de onde a API é iniciada, crie a pasta `config`.
2. Copie o `local.exemplo.yml` para `config/local.yml` e preencha.
3. Deixe o arquivo legível só para o usuário que roda a API.

Uma variável de ambiente com o mesmo nome vale mais que o arquivo.

**Guarde uma cópia desse arquivo em local seguro.** Ele não está no Git: se o servidor for perdido, os valores vão junto.

## Antes de colocar no ar

- Use uma `JWT_SECRET` nova, com 32 caracteres ou mais. Não reaproveite a de desenvolvimento.
- Use um usuário do MySQL só da API, com senha forte, em vez do `root`.
- Depois que o administrador for criado, tire `ADMIN_SENHA` da configuração.
- Sirva a API por HTTPS.
- Atrás de um proxy, configure `server.forward-headers-strategy`; senão todos dividem o mesmo limite de tentativas.
- O limite por endereço (`app.limite.por-endereco`, 30) conta todo cadastro. No lançamento, com muita gente na mesma rede, aumente.

## Endereço da API no app

Em desenvolvimento o app procura a API na porta 8090 do mesmo computador que roda o Expo. Para publicar, defina `EXPO_PUBLIC_API_URL` com o endereço HTTPS da API. Esse valor vai dentro do app, então não é segredo.

## Bom saber

- **Sair:** no Android, apaga os cookies de todos os sites e o que os botões do colaborador guardaram no app. No iPhone o app não consegue apagar depois, então os sites abertos nele não guardam o login. Mudar isso no iPhone pede uma biblioteca nativa e sair do Expo Go.
- **Botões:** são carregados só quando a tabela `atalho` está vazia. Para mudar depois, use o [painel](painel/).
- **Matrículas:** toda segunda, às 3h, a API lê nas bases do RH (SQL Server) as matrículas sem rescisão e troca a cópia guardada em `matricula_ativa`. O cadastro confere só nessa cópia. Para ligar, preencha `app.rh.url` (sem `databaseName`), `app.rh.usuario`, `app.rh.senha` e `app.rh.bases` (as bases com a tabela `FUNCIONARIO`, separadas por vírgula, somadas na leitura) no `local.yml` (modelo em `local.exemplo.yml`); sem a url, ou com a cópia vazia, o cadastro não confere. Se a leitura falhar ou vier vazia, a cópia antiga continua valendo. O administrador pode forçar a leitura com `POST /api/admin/matriculas/sincronizar`.
- **Tabelas:** quem cria é o Hibernate (`ddl-auto=update`). Ele não renomeia nem apaga coluna; isso se faz à mão no banco.
- **Limite de tentativas:** fica na memória. Zera quando a API reinicia e não é dividido entre duas cópias.
- **Senha esquecida do administrador:** ele não troca por CPF e matrícula. Apague a linha dele no banco e reinicie com `ADMIN_CPF` e `ADMIN_SENHA`.

## O que ainda não foi feito

- Texto definitivo dos termos e da política de privacidade (o do app é provisório).
- Avisos no celular e estatísticas de uso.
- Publicação nas lojas.
- Conferir no celular: documentos em PDF, sites abertos dentro do app, banner, telefone, e-mail e mapa.
