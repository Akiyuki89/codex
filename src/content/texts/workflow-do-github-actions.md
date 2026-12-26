> [!definicao]
>
> Um **workflow** é um arquivo YAML em `.github/workflows` que diz **quando** rodar e **quais jobs** executar. Cada job é uma lista de passos em uma máquina.

> [!analogia] A cozinha do restaurante
>
> O **workflow** é a receita. Cada **job** é um cozinheiro com a própria bancada. Cada **step** é uma linha da receita, feita em ordem.
>
> Dois cozinheiros trabalham ao mesmo tempo, mas um não alcança a bancada do outro.

```animacao
cozinha-do-workflow
```

## O arquivo inteiro

```yaml .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  testes:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - name: Baixar o código
        uses: actions/checkout@v7

      - name: Preparar o Node
        uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm

      - name: Instalar dependências
        run: npm ci

      - name: Testar
        run: npm test
```

## De cima para baixo

| Linha | Diz |
| --- | --- |
| `name` | O nome na aba Actions |
| `on` | Quais eventos disparam |
| `permissions` | O que o token pode fazer no repositório |
| `jobs` | O trabalho |
| `testes` | O id do job, escolhido por você |
| `runs-on` | Em que máquina |
| `timeout-minutes` | Quando desistir |
| `uses` | Chama uma action pronta |
| `with` | Os parâmetros dela |
| `run` | Um comando no terminal |

## A hierarquia

```arvore
workflow/
  job-testes/ # máquina 1
    step-checkout
    step-instalar
    step-testar
  job-lint/ # máquina 2, ao mesmo tempo
    step-checkout
    step-lint
```

> [!atencao] A máquina começa vazia
>
> O código do repositório **não** está lá. Por isso quase todo job começa com `actions/checkout`.

> [!atencao] YAML vive de espaços
>
> Um recuo errado muda o significado. Use dois espaços, nunca tabulação, e a extensão do GitHub Actions no editor.
