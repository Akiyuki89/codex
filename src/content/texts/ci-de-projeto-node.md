> [!definicao]
>
> Um **quality gate** é um portão: a mudança só passa se cumprir todas as exigências. O CI é quem confere.

> [!analogia] A revista do aeroporto
>
> Primeiro o documento, que é rápido. Depois a esteira de raio X. A inspeção demorada fica **por último**, só para quem passou no resto.

```animacao
portao-de-qualidade
```

## O arquivo

```yaml .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  qualidade:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false

      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm

      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run build
```

```json package.json
{
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "build": "next build"
  }
}
```

## Por que cada detalhe

| Trecho | Motivo |
| --- | --- |
| `npm ci` | Instala **exatamente** o que está no `package-lock.json` |
| `node-version-file` | Uma fonte só para a versão |
| `typecheck` separado | Vitest e Node apagam os tipos sem conferir |
| `cancel-in-progress` | Novo commit no PR cancela a execução antiga |
| `persist-credentials: false` | O token não fica gravado na pasta do Git |
| `timeout-minutes` | Um teste travado não consome seis horas |

## Quanto testar

```ramos
Proporcional ao risco
A cada commit -> lint, tipos, testes de unidade
A cada PR -> testes de integração e build
Antes de publicar -> testes de ponta a ponta do fluxo principal
Toda noite -> a suíte lenta, segurança e desempenho
```

> [!sim] Em outras linguagens, muda só o miolo
>
> Python usa `actions/setup-python` e `pytest`. Go usa `actions/setup-go` e `go test ./...`. O desenho do portão é o mesmo.
