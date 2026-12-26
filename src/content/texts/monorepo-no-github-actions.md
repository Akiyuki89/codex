> [!definicao]
>
> Em um **monorepo**, vários projetos vivem no mesmo repositório. O desafio do CI é **não testar tudo** quando só um mudou.

> [!analogia] O prédio com um vazamento
>
> Pingou no 302? O encanador olha o 302 e **o de baixo**. Não quebra a parede dos quarenta apartamentos. Mas, se o cano é do prédio, aí sim, todo mundo.

```animacao
vazamento-no-302
```

## A armadilha do paths

> [!nao] Filtro no gatilho com check obrigatório
>
> `on.pull_request.paths: ["apps/api/**"]` parece perfeito. Mas, se o PR só mexe no site, o workflow **não roda**, o check obrigatório fica “esperando”, e ninguém consegue fazer o merge.

## O jeito seguro

```yaml
name: CI
on: [pull_request]
permissions:
  contents: read
  pull-requests: read

jobs:
  mudancas:
    runs-on: ubuntu-latest
    outputs:
      api: ${{ steps.filtro.outputs.api }}
      web: ${{ steps.filtro.outputs.web }}
    steps:
      - uses: dorny/paths-filter@v4
        id: filtro
        with:
          filters: |
            api:
              - "apps/api/**"
              - "packages/**"
              - "package-lock.json"
            web:
              - "apps/web/**"
              - "packages/**"
              - "package-lock.json"

  api:
    needs: mudancas
    if: needs.mudancas.outputs.api == 'true'
    runs-on: ubuntu-latest
    steps:
      - run: echo "testando a api"

  web:
    needs: mudancas
    if: needs.mudancas.outputs.web == 'true'
    runs-on: ubuntu-latest
    steps:
      - run: echo "testando o site"

  ci-ok:
    if: always()
    needs: [mudancas, api, web]
    runs-on: ubuntu-latest
    steps:
      - if: contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled')
        run: exit 1
```

O workflow **sempre roda**, os jobs podem ser pulados, e o `ci-ok` dá a resposta final.

## Com Turborepo ou Nx

Essas ferramentas conhecem as dependências entre os projetos e testam **só os afetados**:

```yaml
steps:
  - uses: actions/checkout@v7
    with:
      fetch-depth: 0 # precisa da história para comparar
  - run: npm ci
  - run: npx turbo run lint test build --affected
```

| Situação | Escolha |
| --- | --- |
| 2 ou 3 apps independentes | Filtro de caminhos |
| Muitos pacotes que dependem uns dos outros | Turborepo ou Nx |
