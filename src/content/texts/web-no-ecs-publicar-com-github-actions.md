> [!definicao]
>
> Publicar é trocar a imagem que o serviço usa. O **pipeline** faz isso a cada envio para a `main`: monta, envia ao ECR, migra o banco, troca a versão aos poucos e confere se ficou.

> [!analogia] A troca de turno
>
> O turno novo não entra quando o antigo vai embora. Ele **chega antes**, veste o avental, atende o primeiro cliente, e só então o antigo sai. Se o pessoal novo não aparece ou passa mal, o antigo fica. O cliente não percebe a troca.

```animacao
troca-de-turno-aws
```

**O caminho de uma publicação**

```fluxo
Código na main | o pipeline começa
Crachá de uma hora | o GitHub prova quem é, e a AWS entrega credenciais temporárias
Imagem | montada e enviada com o código do commit
Definição nova | igual à anterior, com outra imagem
Migração | tarefa avulsa; se falhar, para aqui
Troca | tarefas novas entram, as antigas saem
Conferência | a versão no ar é mesmo a nova?
```

## O crachá, sem chave guardada

```yaml .github/workflows/publicar.yml, o começo
name: publicar
on:
  push:
    branches: [main]

permissions:
  id-token: write # pedir o crachá temporário da AWS
  contents: read

concurrency:
  group: publicar-producao
  cancel-in-progress: false

env:
  REGISTRO: 123456789012.dkr.ecr.sa-east-1.amazonaws.com

jobs:
  api:
    runs-on: ubuntu-24.04-arm
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/quitanda-publicar
          aws-region: sa-east-1
      - uses: aws-actions/amazon-ecr-login@v2

      - name: Montar e enviar a imagem
        run: |
          docker build -t "$REGISTRO/quitanda/api:$GITHUB_SHA" api
```

Não existe `AWS_SECRET_ACCESS_KEY` nos segredos do GitHub. O pipeline apresenta um documento assinado pelo GitHub, e a AWS confere **de qual repositório e ambiente** ele veio:

```hcl publicacao.tf, quem pode
resource "aws_iam_role" "publicar" {
  name = "quitanda-publicar"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRoleWithWebIdentity"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Condition = {
        StringEquals = { "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com" }
        StringLike   = { "token.actions.githubusercontent.com:sub" = var.assunto_do_github }
      }
    }]
  })
}

variable "assunto_do_github" {
  default = "repo:quitanda@1234567/loja@7654321:environment:producao"
}
```

O `sub` do exemplo traz os números da conta e do repositório. É o formato novo do GitHub, que impede alguém de registrar um nome abandonado e se passar por você. Repositórios antigos podem ainda usar o formato sem números: veja o valor real na aba de OIDC das configurações do repositório antes de copiar.

O ambiente `producao` do GitHub pode exigir a **aprovação de uma pessoa**. É o lugar certo para essa trava.

## A definição nova

```yaml publicar.yml, registrar
- name: Registrar a nova definição
  id: definicao
  run: |
    aws ecs describe-task-definition --task-definition quitanda-api --query taskDefinition > atual.json
    jq --arg imagem "$REGISTRO/quitanda/api:$GITHUB_SHA" '
      .containerDefinitions[0].image = $imagem
      | del(.taskDefinitionArn, .revision, .status, .requiresAttributes,
            .compatibilities, .registeredAt, .registeredBy)' atual.json > nova.json
    arn=$(aws ecs register-task-definition --cli-input-json file://nova.json \
      --query taskDefinition.taskDefinitionArn --output text)
    echo "arn=$arn" >> "$GITHUB_OUTPUT"
```

O pipeline baixa a definição que está no ar e troca **uma linha**. Memória, segredos e papéis continuam sendo assunto do Terraform. Esse mesmo trecho, rodado em um emulador do ECS:

```text saída
arn:aws:ecs:sa-east-1:123456789012:task-definition/quitanda-api:1
arn:aws:ecs:sa-east-1:123456789012:task-definition/quitanda-api:2

<   "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:a1b2c3d",
>   "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:9f8e7d6",
```

O nome da imagem é o código do commit, e nunca `latest`. Com `latest`, a tarefa que nascer amanhã pode ser **outra versão**, e voltar atrás vira adivinhação.

## Migrar antes de trocar

```yaml publicar.yml, migrar
- name: Migrar o banco antes de trocar o código
  env:
    DEFINICAO: ${{ steps.definicao.outputs.arn }}
  run: |
    rede=$(aws ecs describe-services --cluster quitanda --services api \
      --query 'services[0].networkConfiguration' --output json)
    tarefa=$(aws ecs run-task --cluster quitanda --launch-type FARGATE \
      --task-definition "$DEFINICAO" --network-configuration "$rede" \
      --overrides '{"containerOverrides":[{"name":"api","command":["node","migrar.js"]}]}' \
      --query 'tasks[0].taskArn' --output text)
    aws ecs wait tasks-stopped --cluster quitanda --tasks "$tarefa"
    codigo=$(aws ecs describe-tasks --cluster quitanda --tasks "$tarefa" \
      --query 'tasks[0].containers[0].exitCode' --output text)
    test "$codigo" = 0
```

A tarefa usa a **imagem nova** com outro comando. O `wait` só espera parar: ele fica satisfeito mesmo se a migração falhou. Por isso, a última linha confere o código de saída.

## Trocar aos poucos

```hcl ecs.tf, a troca
deployment_minimum_healthy_percent = 100
deployment_maximum_percent         = 200
deployment_circuit_breaker {
  enable   = true
  rollback = true
}
lifecycle { ignore_changes = [desired_count, task_definition] }
```

- **100% no mínimo**: nenhuma tarefa antiga sai antes de uma nova estar saudável.
- **200% no máximo**: durante a troca, paga-se o dobro por alguns minutos.
- **Disjuntor com volta**: se as novas não param de pé, o ECS devolve a versão anterior.
- **`ignore_changes`**: o Terraform não desfaz o que o pipeline publicou.

Uma pegadinha: depois que o disjuntor volta atrás, o serviço fica **estável**, e o `wait` termina com sucesso. O pipeline ficaria verde com a versão velha no ar. A última linha compara as duas:

```yaml publicar.yml, trocar
- name: Trocar a versão, aos poucos
  env:
    DEFINICAO: ${{ steps.definicao.outputs.arn }}
  run: |
    aws ecs update-service --cluster quitanda --service api --task-definition "$DEFINICAO" > /dev/null
    aws ecs wait services-stable --cluster quitanda --services api
    no_ar=$(aws ecs describe-services --cluster quitanda --services api \
      --query 'services[0].taskDefinition' --output text)
    test "$no_ar" = "$DEFINICAO" # diferente: o ECS desistiu e voltou para a anterior
```

## E o front

Falta um segundo trabalho no arquivo, o `front`. Ele repete estes passos sem a migração, com a pasta e o serviço `front`, e roda **depois** do da API (`needs: api`). Assim a página nova nunca chama uma rota que ainda não existe.

Há um detalhe do Next.js: quem está com a página aberta ainda pede os arquivos da versão **anterior**. Como o CloudFront guarda `/_next/static/*` por um ano, quase todos ainda serão encontrados. Para garantir, copie essa pasta para um bucket S3 a cada publicação.

## Voltar atrás de propósito

```bash voltar para a definição 41
aws ecs update-service --cluster quitanda --service api --task-definition quitanda-api:41
```

Um comando, um ou dois minutos. O código volta, o **banco não**: por isso a migração precisa servir às duas versões.

A seguir, [escala, alarmes e custo](/conceitos/web-no-ecs-escala-alarmes-e-custo-por-mes).

> [!atencao] O papel que pode tudo
>
> Para "destravar", alguém dá `AdministratorAccess` ao papel do GitHub. Agora, quem conseguir alterar um arquivo do repositório é **dono da conta**. O papel deste projeto só envia imagem, registra definição e mexe nos dois serviços. O `iam:PassRole` tem lista fechada, porque sem ela o pipeline poderia entregar um papel poderoso a uma tarefa qualquer.
