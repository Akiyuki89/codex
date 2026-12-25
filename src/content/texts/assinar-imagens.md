Alguém roubou o token do registry e trocou a imagem `1.4.0`. O deploy baixa normalmente. Como perceber?

```animacao
assinatura-confere
```

## Assinar no CI, sem chave

O **Cosign** usa a identidade do próprio workflow. Não há chave para guardar, nem para vazar:

```yaml .github/workflows/imagem.yml
permissions:
  contents: read
  packages: write
  id-token: write        # a identidade vem daqui

steps:
  - uses: sigstore/cosign-installer@v4.1.4
  - run: cosign sign --yes ghcr.io/minha-org/api@${{ steps.build.outputs.digest }}
```

## Verificar antes de usar

```bash
cosign verify \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity-regexp '^https://github.com/minha-org/api/' \
  ghcr.io/minha-org/api@sha256:9f2c…
```

Ele responde duas perguntas: saiu do **nosso** repositório? O conteúdo é **o mesmo**?

> [!dominio]
>
> Assinatura que ninguém confere é decoração. Coloque o `verify` como passo obrigatório do deploy, ou uma política no cluster.

> [!nao] `DOCKER_CONTENT_TRUST=1`
>
> Muito tutorial ainda ensina. O Docker Content Trust saiu da CLI no Docker 29, e o servidor que guardava as assinaturas foi desligado em 8 de dezembro de 2026.

> [!atencao] O que ela não diz
>
> Uma imagem assinada pode ter falhas. A assinatura prova a **origem**, e não a qualidade.
