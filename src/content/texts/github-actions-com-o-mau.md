> [!definicao]
>
> O **GitHub Actions** faz o que você faria no terminal, em uma máquina limpa, a cada push na `main`.

> [!analogia] O padeiro da madrugada
>
> Alguém que segue a **mesma receita**, na mesma ordem, sem pular passo, todo dia. E que não abre a loja se o pão queimou.

```animacao
padeiro-da-madrugada-mau
```

## Guardar as chaves

No GitHub: **Settings**, **Secrets and variables**, **Actions**, **New repository secret**.

| Nome | Valor |
| --- | --- |
| `MAU_KEY` | A chave do painel |
| `MAU_SECRET` | O segredo do painel |

## O fluxo

```yaml .github/workflows/mau.yml
name: Publicar no Mau
on:
  push:
    branches: [main]

concurrency:
  group: mau-producao
  cancel-in-progress: false

permissions:
  contents: read

jobs:
  publicar:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npx mau deploy --dockerfile Dockerfile --wait-for-service-stability
        env:
          MAU_KEY: ${{ secrets.MAU_KEY }}
          MAU_SECRET: ${{ secrets.MAU_SECRET }}
          GIT_HASH: ${{ github.sha }}
```

| Parte | Por quê |
| --- | --- |
| `concurrency` | Dois pushes seguidos publicam um depois do outro |
| `npm test` antes | Falhou? O passo do deploy não roda |
| `npx mau` | Usa a versão que está no `package.json` do projeto |

O computador do GitHub já vem com Docker. Este fluxo segue a documentação e as opções da CLI; não foi executado com uma conta real.

## Se a API está em uma subpasta

Acrescente ao job:

```yaml
    defaults:
      run:
        working-directory: api
```

E, no `setup-node`, `cache-dependency-path: api/package-lock.json`.

> [!sim] Peça aprovação para produção
>
> Crie um **environment** chamado `producao` no GitHub, com revisor obrigatório, e ponha `environment: producao` no job.

> [!nao] Escrever a chave direto no arquivo
>
> O repositório guarda para sempre. Se aconteceu, gere outra no painel e apague a antiga.

> [!atencao] `nest deploy` faz perguntas
>
> Em um robô, ninguém responde, e o fluxo fica parado até o limite de tempo. Use `mau deploy`.
