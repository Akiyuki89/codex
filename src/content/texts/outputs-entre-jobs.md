> [!definicao]
>
> Um **output** é um valor de texto que um passo ou job entrega para quem vem depois.

> [!analogia] O bilhete na janelinha
>
> Cada cozinheiro está em uma sala. Eles não se veem, mas podem passar um **bilhete** pela janelinha. Bilhete, e não a panela inteira: para isso existe o elevador de carga, os [artefatos](/conceitos/artefatos-no-github-actions).

```animacao
bilhete-na-janelinha
```

## O caminho completo

```yaml
name: versao
on:
  push:
    branches: [main]
permissions:
  contents: read

jobs:
  preparar:
    runs-on: ubuntu-latest
    outputs:
      versao: ${{ steps.ler.outputs.versao }}
    steps:
      - uses: actions/checkout@v7
      - id: ler
        run: echo "versao=$(node -p "require('./package.json').version")" >> "$GITHUB_OUTPUT"

  publicar:
    needs: preparar
    runs-on: ubuntu-latest
    steps:
      - env:
          VERSAO: ${{ needs.preparar.outputs.versao }}
        run: echo "Publicando $VERSAO"
```

```fluxo
O passo grava em GITHUB_OUTPUT
O job declara o output
O outro job lê em needs
```

As três partes são necessárias. Esquecer o `outputs` do job é o erro mais comum, e o valor chega **vazio**, sem aviso.

## Texto com várias linhas

```bash
{
  echo "notas<<FIM"
  git log --oneline -5
  echo "FIM"
} >> "$GITHUB_OUTPUT"
```

## Qual caminho usar

| Preciso passar | Uso |
| --- | --- |
| Um valor para o próximo passo | `GITHUB_ENV` ou output |
| Um valor para outro job | Output do job |
| Arquivos para outro job | Artefato |
| Dependências entre execuções | Cache |

> [!atencao] Segredos não atravessam
>
> Se o valor contém um segredo mascarado, o GitHub **descarta** o output e ele chega vazio. Leia o segredo de novo no outro job.
