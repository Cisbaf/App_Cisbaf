# App CISBAF

Aplicativo para Android e iPhone do CISBAF, com a API que cuida das contas dos colaboradores.

O público vê notícias, processos seletivos, banner e acesso rápido. O colaborador, com login, vê também os atalhos dele.

## O que tem aqui

| Pasta | O que é | Tecnologias |
|---|---|---|
| [`CisbafAppFront/`](CisbafAppFront/) | O aplicativo | TypeScript, React Native, Expo SDK 58, expo-router, Jest |
| [`CisbafAppBack/`](CisbafAppBack/) | A API | Java 21, Spring Boot 4, Spring Security, JPA, MySQL, JWT |
| [`painel/`](painel/) | O painel do administrador | TypeScript, React, Vite |

O app já lê as notícias, os processos e o banner do site do CISBAF e guarda uma cópia para funcionar sem internet. O colaborador já entra pelo app, vê os próprios dados e os atalhos dele; cria a conta, troca a senha esquecida e exclui a conta por lá.

## API

| Rota | Quem usa | O que faz |
|---|---|---|
| `GET /api/setores` | todos | Lista os setores |
| `POST /api/cadastro` | todos | Cria a conta do colaborador |
| `POST /api/login` | todos | Entra com CPF e senha e devolve o token |
| `POST /api/senha` | todos | Troca a senha esquecida com CPF e matrícula |
| `POST /api/conta/excluir` | todos | Exclui a conta com CPF e senha (página `/excluir-conta.html`) |
| `GET /api/atalhos` | todos | Botões do acesso rápido; logado, vêm também os do colaborador |
| `GET /api/conta` | colaborador | Dados de quem está logado, com o CPF escondido em parte |
| `DELETE /api/conta` | colaborador | Exclui a própria conta |
| `GET /api/admin/colaboradores` | administrador | Lista os cadastrados, em páginas |
| `POST /api/admin/colaboradores/{id}/banir` | administrador | Bloqueia um cadastro |
| `POST /api/admin/setores` | administrador | Cria um setor |
| `PUT /api/admin/setores/{id}` | administrador | Renomeia um setor |
| `POST /api/admin/matriculas/sincronizar` | administrador | Atualiza agora a cópia das matrículas ativas do RH |

Cuidados com os dados: senha cifrada com BCrypt, CPF nunca devolvido inteiro, limite de tentativas, conta banida ou excluída perde o acesso na hora, e do banido fica só o necessário para impedir novo cadastro.

## Como rodar

**API** (Java 21 e MySQL). Antes, crie o arquivo de configuração: veja [CONFIGURACAO.md](CONFIGURACAO.md).

```bash
cd CisbafAppBack
./mvnw spring-boot:run
```

**App** (Node 22.13+ ou 24.3+). Detalhes no [README do app](CisbafAppFront/README.md).

```bash
cd CisbafAppFront
npm install
npx expo start
```

## Testes

Os testes da API usam um banco em memória e não precisam do MySQL.

```bash
cd CisbafAppBack && ./mvnw test
```

```bash
cd CisbafAppFront && npm test
```

---

Desenvolvido por: TI – Setor de Desenvolvimento – CISBAF
