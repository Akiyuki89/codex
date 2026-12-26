> [!definicao]
>
> O **GITHUB_TOKEN** é uma credencial criada automaticamente para cada job. O bloco `permissions` diz **o que ela pode fazer**.

> [!analogia] O crachá de visitante
>
> Vale por um dia, só neste prédio. A recepção escolhe os andares. Dar acesso a **todos** porque é mais fácil funciona até alguém perder o crachá.

```animacao
cracha-de-visitante
```

## O padrão recomendado

```yaml
name: CI
on: [pull_request]

permissions:
  contents: read # vale para todos os jobs

jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

  comentar:
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write # só este job, e só isto
    steps:
      - env:
          GH_TOKEN: ${{ github.token }}
          PR: ${{ github.event.pull_request.number }}
        run: gh pr comment "$PR" --repo "$GITHUB_REPOSITORY" --body "Tudo certo"
```

> [!atencao] Declarou uma, zerou as outras
>
> No job `comentar`, o `contents: read` do topo **não vale mais**. Se ele também precisasse do código, seria necessário repetir a linha.

## As mais comuns

| Permissão | Para |
| --- | --- |
| `contents: read` | Baixar o código |
| `contents: write` | Criar tags, releases e commits |
| `pull-requests: write` | Comentar e etiquetar PRs |
| `issues: write` | Criar e comentar issues |
| `packages: write` | Publicar imagens no GHCR |
| `id-token: write` | Pedir um token OIDC para a nuvem |
| `pages: write` | Publicar no GitHub Pages |

`permissions: {}` tira tudo. É o melhor ponto de partida para quem não usa a API.

## O que ele não faz

- Não acessa **outro** repositório privado. Use um GitHub App.
- Não dispara novos workflows ao fazer `push`.
- Não ganha escrita em PR de **fork**, mesmo que você peça.

> [!sim] Mude o padrão da organização
>
> Em **Settings → Actions → General**, escolha “Read repository contents” como permissão padrão. Assim, um workflow sem o bloco já nasce limitado.
