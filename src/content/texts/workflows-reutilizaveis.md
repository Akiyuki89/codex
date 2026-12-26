> [!definicao]
>
> Um **workflow reutilizável** é um workflow que outro pode chamar. Ele recebe entradas, executa jobs e devolve saídas.

> [!analogia] A receita da rede de restaurantes
>
> Em vez de cada filial inventar o próprio hambúrguer, a matriz escreve **uma receita**. A filial diz só: *dois, sem cebola*. Mudou a receita? Todas passam a fazer do jeito novo.

```animacao
receita-da-matriz
```

## A receita

```yaml .github/workflows/ci-node.yml
name: CI de Node
on:
  workflow_call:
    inputs:
      node:
        description: Versão do Node
        type: string
        default: "24"
    secrets:
      TOKEN_DO_REGISTRO:
        required: false
    outputs:
      versao:
        description: A versão do pacote
        value: ${{ jobs.testar.outputs.versao }}

permissions:
  contents: read

jobs:
  testar:
    runs-on: ubuntu-latest
    outputs:
      versao: ${{ steps.v.outputs.versao }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ inputs.node }}
          cache: npm
      - run: npm ci
        env:
          NODE_AUTH_TOKEN: ${{ secrets.TOKEN_DO_REGISTRO }}
      - run: npm test
      - id: v
        run: echo "versao=$(node -p "require('./package.json').version")" >> "$GITHUB_OUTPUT"
```

## A filial

```yaml .github/workflows/ci.yml
name: CI
on: [pull_request]
permissions:
  contents: read
jobs:
  ci:
    uses: loja/automacoes/.github/workflows/ci-node.yml@v2
    with:
      node: "24"
    secrets:
      TOKEN_DO_REGISTRO: ${{ secrets.TOKEN_DO_REGISTRO }}

  avisar:
    needs: ci
    runs-on: ubuntu-latest
    steps:
      - env:
          VERSAO: ${{ needs.ci.outputs.versao }}
        run: echo "Testada a versão $VERSAO"
```

No mesmo repositório, o endereço é `./.github/workflows/ci-node.yml`.

## Regras

| Regra | Valor |
| --- | --- |
| Níveis de chamada | Até 10 |
| Workflows diferentes por arquivo | Até 50 |
| Permissões | Só podem **diminuir** de um nível para o outro |
| `env` do chamador | **Não passa**. Use `inputs` |

> [!atencao] Uma mudança atinge todos
>
> Ao apontar para `@main`, um erro na receita quebra **todos** os repositórios de uma vez. Use versões, como `@v2`, ou um SHA.
