> [!definicao]
>
> **CI/CD** é a esteira que leva o código até o ar: testa, empacota e publica, sempre do mesmo jeito. O **GitHub Actions** é o robô que move essa esteira. A DigitalOcean oferece peças prontas para ele.

> [!analogia] A esteira da padaria
>
> O padeiro não leva cada pão na mão até a loja. A massa entra na **esteira**, passa pelo forno, pela balança e pela embalagem. Pão fora do peso **cai antes** da loja. Às seis da manhã de domingo, o processo é igual ao de terça.

```animacao
esteira-da-padaria-digitalocean
```

## Precisa mesmo?

Se a sua aplicação está no [App Platform](/conceitos/deploy-no-app-platform) com `deploy_on_push`, cada envio já publica. O Actions entra quando você quer que **os testes decidam** se publica, ou quando o destino é o [DOKS](/conceitos/doks).

## O token

Crie um [token](/conceitos/tokens-da-digitalocean) com validade e só os escopos do trabalho, e guarde nos [segredos do GitHub](/conceitos/segredos-no-github-actions) como `DIGITALOCEAN_ACCESS_TOKEN`. As peças oficiais pedem esse token de longa duração, então a data de troca vai para a agenda.

## Para o App Platform

Tire o `deploy_on_push` da [app spec](/conceitos/app-spec), senão publica duas vezes.

```yaml .github/workflows/app.yml
name: publicar-app
on:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: producao
  cancel-in-progress: false

jobs:
  testar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci
      - run: npm test

  publicar:
    needs: testar
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: digitalocean/app_action/deploy@v2
        with:
          token: ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}
          print_build_logs: true
```

A peça lê `.do/app.yaml` e espera o resultado. `needs` segura a publicação até os testes passarem, e `concurrency` impede duas ao mesmo tempo. Ela também cria **prévias por pull request**, com `deploy_pr_preview`: lembre-se de apagar cada prévia com a peça `delete`, porque elas são cobradas.

## Para o DOKS

```yaml .github/workflows/doks.yml
name: publicar-doks
on:
  push:
    branches: [main]

permissions:
  contents: read

env:
  IMAGEM: registry.digitalocean.com/quiosque/api:${{ github.sha }}

jobs:
  publicar:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: digitalocean/action-doctl@v2
        with:
          token: ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}

      - run: doctl registry login --expiry-seconds 1200
      - run: docker build -t "$IMAGEM" .
      - run: docker push "$IMAGEM"

      - run: doctl kubernetes cluster kubeconfig save quiosque --expiry-seconds 600
      - run: kubectl set image deployment/api api="$IMAGEM"
      - run: kubectl rollout status deployment/api --timeout=180s
```

Repare em três coisas:

- a imagem leva o **código do commit**, então dá para saber o que está no ar e voltar;
- os acessos ao registro e ao cluster **vencem em minutos**;
- a última linha espera os pods novos ficarem prontos. Sem ela, a esteira fica verde com o site quebrado.

## Voltar

```bash
doctl apps list-deployments ID_DO_APP
kubectl rollout undo deployment/api
```

No App Platform, o botão de [rollback](/conceitos/deploy-no-app-platform) volta para uma das últimas publicações. Mudança de banco não volta junto: por isso, faça [migrações que aceitam as duas versões](/conceitos/migracoes-sem-parada).

> [!sim] Trave a versão das peças
>
> Em repositório importante, aponte cada peça para um commit exato, e não para `@v2`. Se alguém invadir o projeto da peça, o seu robô continua com a versão que você revisou.

> [!nao] Token de acesso total no robô
>
> Um pull request malicioso ou uma peça invadida pode ler o segredo. Com escopo pequeno, o estrago é pequeno. E não entregue segredos a fluxos disparados por código de fora.

> [!atencao] Publicou e quebrou às 18h de sexta
>
> A esteira deixa publicar a qualquer hora. Combine o horário com o time e tenha o comando de voltar escrito no próprio repositório.
