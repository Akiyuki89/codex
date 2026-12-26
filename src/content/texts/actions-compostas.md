> [!definicao]
>
> Uma **action composta** é uma pasta com um `action.yml` que lista passos. Quem chama vê **um passo só**.

> [!analogia] O kit de feijoada
>
> Em vez de comprar cada carne separada, você pega o **kit**. A panela e o fogão continuam sendo os seus.

## Criando

```yaml .github/actions/preparar/action.yml
name: Preparar projeto
description: Instala o Node e as dependências
inputs:
  node:
    description: Versão do Node
    default: "24"
outputs:
  versao:
    description: Versão do pacote
    value: ${{ steps.v.outputs.versao }}
runs:
  using: composite
  steps:
    - uses: actions/setup-node@v7
      with:
        node-version: ${{ inputs.node }}
        cache: npm
    - run: npm ci
      shell: bash
    - id: v
      shell: bash
      run: echo "versao=$(node -p "require('./package.json').version")" >> "$GITHUB_OUTPUT"
```

## Usando

```yaml
steps:
  - uses: actions/checkout@v7 # precisa vir antes: a action está no repositório
  - id: preparar
    uses: ./.github/actions/preparar
  - run: npm test
```

> [!nao] Esquecer o shell
>
> Dentro de uma action composta, todo `run` precisa de `shell: bash`. Fora dela, é opcional, e por isso muita gente erra ao copiar.

## Composta ou reutilizável?

| | Action composta | Workflow reutilizável |
| --- | --- | --- |
| Reaproveita | Passos | Jobs inteiros |
| Onde é chamada | Em um `step` | Em um `job` |
| Escolhe a máquina | Não | Sim |
| Recebe segredos | Só como `input` | Com o bloco `secrets` |
| Mostra cada passo no log | Agrupado | Separado |

> [!atencao] Entradas chegam como texto
>
> Em uma action, todo `input` é texto. Compare com aspas: `inputs.simular == 'true'`.
