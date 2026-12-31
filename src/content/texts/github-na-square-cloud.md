> [!definicao]
>
> Há **dois caminhos**: a Square Cloud ler o seu repositório, ou o GitHub construir e mandar o resultado para ela.

> [!analogia] Entrega direta ou com montagem
>
> A loja entrega a caixa **como está**. Se o produto precisa de montagem, alguém monta **antes** e só então entrega.

```animacao
entrega-ou-montagem-square
```

## Qual usar

```ramos
Meu projeto precisa de build?
Não, é JavaScript ou Python puro -> ligação direta
Sim, TypeScript, Vite ou Next -> GitHub Actions
Não, mas quero rodar testes antes -> GitHub Actions
```

## Ligação direta

No painel: aplicação, **Settings**, **Deploys**, escolha o repositório e a branch. Ou:

```bash
squarecloud app deploy github link ana/recados main
squarecloud app deploy list
```

O aplicativo da Square Cloud no GitHub precisa ter acesso ao repositório.

## GitHub Actions

1. No painel da Square Cloud, em **Account**, **Security**, crie uma chave com as permissões `apps:deploy` e `apps:control`, só para esta aplicação.
2. No GitHub, em **Settings**, **Secrets and variables**, **Actions**:

| Tipo | Nome | Valor |
| --- | --- | --- |
| Secret | `SQUARECLOUD_API_KEY` | A chave |
| Variable | `SQUARECLOUD_APP_ID` | O ID da aplicação |

3. Crie o fluxo:

```yaml .github/workflows/square.yml
name: Publicar na Square Cloud
on:
  push:
    branches: [main]
    paths: ["api/**"]

permissions:
  contents: read

concurrency:
  group: square-api

jobs:
  publicar:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: api
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: api/package-lock.json
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: squarecloudofc/github-action@v2
        with:
          token: ${{ secrets.SQUARECLOUD_API_KEY }}
          install-only: true
      - run: squarecloud commit ${{ vars.SQUARECLOUD_APP_ID }} --restart
```

O `install-only` só instala a CLI. Assim, o `commit` roda na pasta `api`, depois do build.

O fluxo segue a documentação da Square Cloud e não foi executado com uma conta real.

> [!sim] Uma chave por repositório
>
> Vazou? Você apaga uma, e os outros projetos continuam.

> [!nao] Usar a ligação direta em projeto Nest
>
> O repositório não tem a pasta `dist`. A aplicação reinicia e não acha o arquivo principal.

> [!atencao] Primeiro o upload
>
> Faça o primeiro envio pelo terminal ou painel. Só depois existe um ID para o robô usar.
