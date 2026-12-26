> [!definicao]
>
> **Deploy** é colocar a versão nova no ar. Muda o destino, mas o caminho é quase sempre o mesmo.

> [!analogia] Trocar o pneu com calma
>
> Pneu novo já conferido, um parafuso de cada vez, e o **estepe no porta-malas**. Depois, você anda devagar um quarteirão antes de pegar a estrada.

**A forma de todo deploy**

```fluxo
Gerar o pacote uma vez
Publicar em homologação
Aprovar
Publicar o mesmo pacote em produção
Conferir a saúde
```

## Site estático no GitHub Pages

```yaml .github/workflows/pages.yml
name: Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci && npm run build
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.pub.outputs.page_url }}
    steps:
      - id: pub
        uses: actions/deploy-pages@v5
```

## Imagem Docker no GHCR

```yaml
jobs:
  imagem:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ github.token }}
      - uses: docker/build-push-action@v7
        with:
          push: true
          tags: ghcr.io/loja/site:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

A tag é o **commit**. Assim, cada versão no ar aponta para uma linha da história. Mais detalhes em [Build no GitHub Actions](/conceitos/build-no-github-actions).

## Um servidor por SSH

```yaml
  servidor:
    needs: imagem
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - name: Preparar a chave
        env:
          CHAVE: ${{ secrets.SSH_CHAVE }}
          CONHECIDOS: ${{ vars.SSH_CONHECIDOS }}
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$CHAVE" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519
          printf '%s\n' "$CONHECIDOS" > ~/.ssh/known_hosts

      - name: Publicar
        env:
          SERVIDOR: ${{ vars.SERVIDOR }}
        run: ssh "deploy@$SERVIDOR" "cd /srv/loja && VERSAO=$GITHUB_SHA docker compose up -d --wait"

      - name: Conferir
        run: curl -fsS --retry 10 --retry-delay 3 --retry-all-errors https://loja.exemplo.com/saude
```

> [!nao] StrictHostKeyChecking=no
>
> Essa opção aceita **qualquer** servidor que responda, inclusive um impostor. Guarde a chave pública do seu em `known_hosts`.

## Voltar

```bash
gh workflow run publicar.yml -f versao=SHA_ANTERIOR
```

Um botão que publica **qualquer commit já testado** é o melhor plano de volta. Para Kubernetes, veja [Pipeline para Kubernetes](/conceitos/pipeline-para-kubernetes).
