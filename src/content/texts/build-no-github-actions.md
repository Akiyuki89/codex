```yaml .github/workflows/imagem.yml
name: imagem
on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:

permissions:
  contents: read
  packages: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        if: github.event_name != 'pull_request'
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - id: meta
        uses: docker/metadata-action@v6
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=sha
            type=semver,pattern={{version}}

      - id: build
        uses: docker/build-push-action@v7
        with:
          push: ${{ github.event_name != 'pull_request' }}
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
          sbom: true
          provenance: mode=max
```

- **`metadata-action`:** cria as tags a partir do commit e da tag do Git.
- **`type=gha`:** guarda as camadas no cache do GitHub. A primeira vez é lenta, as outras não.
- **`steps.build.outputs.digest`:** o digest publicado. É ele que vai para a assinatura e para o deploy.

## Para o ECR, sem senha

```animacao
oidc-sem-senha
```

```yaml
permissions:
  contents: read
  id-token: write

steps:
  - uses: aws-actions/configure-aws-credentials@v6
    with:
      role-to-assume: arn:aws:iam::123456789012:role/ci-minha-api
      aws-region: us-east-1
  - uses: aws-actions/amazon-ecr-login@v2
```

Na AWS, a role confia **só** no seu repositório e no branch `main`, e só pode enviar para **um** repositório do ECR.

> [!nao] `AWS_ACCESS_KEY_ID` nos secrets
>
> É uma chave que não expira. Se vazar, funciona até alguém perceber. A do OIDC dura pouco e não fica guardada em lugar nenhum.

> [!sim] Fixe as ações pelo commit
>
> Em repositórios sensíveis, troque `@v7` pelo hash completo. Uma tag de ação também pode mudar de lugar.
