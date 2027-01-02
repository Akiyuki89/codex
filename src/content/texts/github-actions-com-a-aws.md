> [!definicao]
>
> O **GitHub Actions** roda tarefas quando algo acontece no repositório. Para publicar na AWS, ele precisa de permissão. O jeito antigo era guardar uma chave como segredo. O atual é a **troca de identidade**: o GitHub mostra um documento assinado, e a AWS devolve uma credencial que vence sozinha.

> [!analogia] O entregador na portaria
>
> Dar uma **cópia da chave** ao entregador funciona, até ele perdê-la. Melhor: ele mostra o crachá da empresa, o porteiro liga para conferir, e entrega um cartão que abre **só a garagem**, **por uma hora**. Amanhã, ele mostra o crachá de novo.

```animacao
entregador-na-portaria-aws
```

A confiança entre os dois, e o papel, estão passo a passo em [acesso sem chave](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws). Aqui está o que vem depois.

## Publicar uma API no ECS

```yaml .github/workflows/publicar-api.yml
name: Publicar a API
on:
  push:
    branches: [main]
    paths: ["api/**"]
permissions:
  id-token: write
  contents: read
concurrency: { group: publicar-api, cancel-in-progress: false }
env:
  REGISTRO: 123456789012.dkr.ecr.sa-east-1.amazonaws.com
jobs:
  construir:
    runs-on: ubuntu-24.04-arm
    steps:
      - uses: actions/checkout@v6
      - run: npm ci && npm test
        working-directory: api
      - uses: aws-actions/configure-aws-credentials@v5
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gha-construir
          aws-region: sa-east-1
      - uses: aws-actions/amazon-ecr-login@v2
      - run: docker build -t "$REGISTRO/api:$GITHUB_SHA" api && docker push "$REGISTRO/api:$GITHUB_SHA"
  publicar:
    needs: construir
    runs-on: ubuntu-24.04-arm
    environment: producao
    steps:
      - uses: actions/checkout@v6
      - uses: aws-actions/configure-aws-credentials@v5
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gha-publicar
          aws-region: sa-east-1
      - run: bash api/publicar.sh "$REGISTRO/api:$GITHUB_SHA"
```

Em repositórios sérios, troque `@v6` pelo número completo do *commit* da ação. Uma etiqueta pode ser movida por quem invadir aquele repositório.

Dois papéis, de propósito. O primeiro roda os testes e as bibliotecas de terceiros, e só pode **enviar imagem**. O segundo só existe no ambiente `producao`, que pede a aprovação de uma pessoa.

## O script que troca a imagem

```bash publicar.sh
#!/usr/bin/env bash
set -euo pipefail
IMAGEM=$1 CLUSTER=quitanda SERVICO=api
aws ecs describe-task-definition --task-definition "$SERVICO" --query taskDefinition > atual.json
jq --arg i "$IMAGEM" '.containerDefinitions[0].image = $i
  | del(.taskDefinitionArn,.revision,.status,.requiresAttributes,.compatibilities,.registeredAt,.registeredBy)' atual.json > nova.json
ARN=$(aws ecs register-task-definition --cli-input-json file://nova.json --query taskDefinition.taskDefinitionArn --output text)
aws ecs update-service --cluster "$CLUSTER" --service "$SERVICO" --task-definition "$ARN" > /dev/null
aws ecs wait services-stable --cluster "$CLUSTER" --services "$SERVICO"
NO_AR=$(aws ecs describe-services --cluster "$CLUSTER" --services "$SERVICO" --query 'services[0].taskDefinition' --output text)
[[ "$NO_AR" == "$ARN" ]] || { echo "a publicação foi desfeita: no ar está ${NO_AR##*/}" >&2; exit 1; }
echo "no ar: ${NO_AR##*/}"
```

As duas últimas linhas existem por um motivo. Se a versão nova falhar e o ECS voltar sozinho, o serviço fica **estável**, e o comando de espera diz que deu certo. O fluxo ficaria verde com a versão antiga no ar.

```bash
bash publicar.sh 123456789012.dkr.ecr.sa-east-1.amazonaws.com/api:4f2a91c
aws ecs describe-task-definition --task-definition api --query 'taskDefinition.containerDefinitions[0].image' --output text
```

```text rodando contra um emulador local, que não liga cópias de verdade
no ar: api:2
123456789012.dkr.ecr.sa-east-1.amazonaws.com/api:4f2a91c
```

## Publicar um site

```yaml o trabalho de um front-end
- run: |
    aws s3 sync dist/assets s3://quitanda-site/assets --cache-control "public,max-age=31536000,immutable"
    aws s3 cp dist/index.html s3://quitanda-site/ --cache-control "no-cache"
    aws cloudfront create-invalidation --distribution-id E1QUITANDA --paths "/index.html"
```

A ordem importa: primeiro os arquivos novos, e só depois o `index.html`, que aponta para eles.

## Quando falha

| Mensagem | Causa |
|---|---|
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` | o `sub` do GitHub não bate com a condição do papel |
| `Credentials could not be loaded` | faltou `id-token: write` |
| `is not authorized to perform: iam:PassRole` | o papel precisa poder entregar o papel da task |
| `exec format error` nos contêineres | imagem de x86 em máquina ARM, ou o contrário |

> [!atencao] Pull request de desconhecido
>
> Em repositório público, qualquer pessoa abre um *pull request* com o arquivo do fluxo alterado. Não dê papel da AWS a fluxos que rodam com código de fora, e evite o gatilho `pull_request_target`. O papel de publicar deve aceitar só o ambiente `producao`.
