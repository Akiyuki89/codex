> [!definicao]
>
> Uma **release** é uma versão publicada, com número, notas e arquivos. O workflow pode criá-la a partir de uma **tag**.

> [!analogia] O lote impresso na embalagem
>
> O número do lote diz **quando e onde** foi feito. Se aparecer um problema, você sabe exatamente de qual fornada veio.

## Da tag à release

```yaml .github/workflows/release.yml
name: Release
on:
  push:
    tags: ["v*"]
permissions:
  contents: write

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci && npm run build
      - run: tar -czf site.tgz dist
      - env:
          GH_TOKEN: ${{ github.token }}
        run: gh release create "$GITHUB_REF_NAME" site.tgz --generate-notes --verify-tag
```

```bash
npm version minor        # muda o package.json e cria a tag
git push --follow-tags
```

## Publicando no npm sem token

```yaml
jobs:
  npm:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          registry-url: https://registry.npmjs.org
      - run: npm ci
      - run: npm publish
```

No site do npm, cadastre o repositório e o arquivo do workflow como **trusted publisher**. Não há `NPM_TOKEN` para vazar.

## Provando a origem

```yaml
permissions:
  contents: read
  id-token: write
  attestations: write
steps:
  - uses: actions/attest@v4
    with:
      subject-path: site.tgz
```

```bash Quem baixa confere
gh attestation verify site.tgz --repo loja/site
```

## Quem decide o número?

| Jeito | Como |
| --- | --- |
| Manual | Você cria a tag |
| **release-please** | Lê os commits e abre um PR com a próxima versão e o changelog |
| **semantic-release** | Publica sozinho a cada merge |

`release-please` e `semantic-release` dependem de mensagens no padrão **Conventional Commits**: `feat`, `fix`, `feat!`.

> [!atencao] A tag não acorda outro workflow
>
> Se um workflow cria a tag usando o `GITHUB_TOKEN`, o `on: push: tags` **não dispara**. Faça tudo no mesmo workflow, ou use o token de um GitHub App.
