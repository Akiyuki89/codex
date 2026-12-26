> [!definicao]
>
> **OIDC** (OpenID Connect) deixa o workflow provar quem é, sem senha. O GitHub assina um documento de identidade, e a nuvem o troca por uma credencial que dura minutos.

> [!analogia] O passaporte no hotel
>
> Em vez de dar uma **cópia da chave** a cada hóspede para sempre, o hotel confere o passaporte e entrega um cartão que **expira amanhã**. Perdeu o cartão? Em pouco tempo ele não abre nada.

```animacao
passaporte-no-hotel
```

## Como funciona

```fluxo
O job pede um token ao GitHub
O GitHub assina: sou o repo X, na branch main
A nuvem confere a assinatura e a regra
A nuvem devolve uma credencial temporária
```

## No workflow

```yaml AWS
permissions:
  id-token: write
  contents: read

jobs:
  publicar:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/publicar-loja
          aws-region: sa-east-1
      - run: aws sts get-caller-identity
```

```yaml Azure
permissions:
  id-token: write
  contents: read

jobs:
  publicar:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: azure/login@v3
        with:
          client-id: ${{ vars.AZURE_CLIENT_ID }}
          tenant-id: ${{ vars.AZURE_TENANT_ID }}
          subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
      - run: az account show
```

Repare que os três ids do Azure **não são segredos**. Sozinhos, não abrem nada.

## A regra do outro lado

O campo **`sub`** diz quem está pedindo:

| Situação | `sub` |
| --- | --- |
| Uma branch | `repo:loja/site:ref:refs/heads/main` |
| Um environment | `repo:loja/site:environment:producao` |
| Um PR | `repo:loja/site:pull_request` |
| Repositório novo, com ids | `repo:loja@123456/site@456789:ref:refs/heads/main` |

> [!atencao] O formato mudou em julho de 2026
>
> Repositórios criados, renomeados ou transferidos depois de **15/07/2026** trazem os ids do dono e do repositório. Se a nuvem responde que o `sub` não confere, é a primeira coisa a olhar.

> [!nao] Curinga aberto demais
>
> `repo:loja/*` deixa **qualquer** repositório da organização assumir o papel. E `repo:loja/site:*` inclui pull requests. Escreva a branch ou o environment.

> [!nao] OIDC com papel de administrador
>
> A porta ficou ótima, mas ela abre para a casa inteira. Separe os papéis: um que só **lê** para o plano, outro que **altera** para o deploy.
