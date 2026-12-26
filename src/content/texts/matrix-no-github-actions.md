> [!definicao]
>
> Uma **matrix** multiplica um job. Você dá as listas, e o GitHub cria uma execução para **cada combinação**.

> [!analogia] O cardápio combinado
>
> Três massas e dois molhos dão **seis** pratos. Você não escreve seis receitas: escreve uma, com as opções.

```animacao
cardapio-combinado
```

## Na prática

```yaml
jobs:
  testes:
    runs-on: ${{ matrix.sistema }}
    strategy:
      fail-fast: false
      matrix:
        sistema: [ubuntu-latest, windows-latest]
        node: [22, 24, 26]
        exclude:
          - sistema: windows-latest
            node: 22
        include:
          - sistema: macos-latest
            node: 24
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node }}
      - run: npm ci
      - run: npm test
```

A conta: 2 × 3 = 6, menos 1 retirado, mais 1 acrescentado. São **6 jobs**.

## Opções

| Opção | Efeito |
| --- | --- |
| `fail-fast: false` | Todas terminam, mesmo se uma falhar |
| `max-parallel: 2` | No máximo duas por vez |
| `exclude` | Tira combinações |
| `include` | Acrescenta casos ou campos extras |

## Lista calculada na hora

Um job descobre a lista, e o próximo a transforma em matrix:

```yaml
jobs:
  descobrir:
    runs-on: ubuntu-latest
    outputs:
      apps: ${{ steps.listar.outputs.apps }}
    steps:
      - id: listar
        run: echo 'apps=["api","web"]' >> "$GITHUB_OUTPUT"

  testar:
    needs: descobrir
    runs-on: ubuntu-latest
    strategy:
      matrix:
        app: ${{ fromJSON(needs.descobrir.outputs.apps) }}
    steps:
      - run: echo "testando ${{ matrix.app }}"
```

> [!atencao] Uma aplicação não precisa de matrix de versões
>
> Se a produção roda Node 24, teste no Node 24. Matrix de versões é para **bibliotecas**, que não sabem onde serão usadas.

O limite é de **256 jobs** por execução.
