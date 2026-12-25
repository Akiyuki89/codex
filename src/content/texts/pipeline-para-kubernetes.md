```animacao
empurrar-ou-puxar
```

| | Push | Pull (GitOps) |
| --- | --- | --- |
| **Quem aplica** | O CI | Um agente no cluster |
| **Quem tem a chave** | O CI, de fora | Ninguém de fora |
| **Mudança à mão** | Fica lá | É desfeita |
| **Para começar** | Mais simples | Uma ferramenta a mais |

> [!analogia]
>
> **Push** é o entregador com a chave da sua casa. **Pull** é você olhar a caixa de correio e buscar.

## Push, passo a passo

```yaml .github/workflows/deploy.yml
name: deploy
on:
  push:
    branches: [main]
permissions:
  contents: read
  id-token: write                # login na nuvem sem senha guardada
concurrency:
  group: deploy-producao         # um deploy por vez
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/deploy-loja
          aws-region: sa-east-1
      - run: aws eks update-kubeconfig --name loja
      - run: |
          helm upgrade --install loja ./chart -n loja \
            --set image.tag=${{ github.sha }} \
            --wait --timeout 5m --rollback-on-failure
```

`--rollback-on-failure` volta sozinho se os pods não ficarem prontos.

## Pull

O CI termina com um **commit** no repositório de configuração, trocando a tag. O resto é com o [Argo CD ou Flux](/conceitos/argo-cd-e-flux).

> [!nao] Um kubeconfig de administrador nos secrets do CI
>
> Quem conseguir rodar um workflow vira dono do cluster. Use identidade temporária e uma Role só naquele namespace.

> [!atencao] `kubectl apply` verde não é deploy feito
>
> Ele só registrou o pedido. Termine sempre com `rollout status`, ou `--wait`.
