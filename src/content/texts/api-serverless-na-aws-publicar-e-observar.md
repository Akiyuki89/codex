> [!definicao]
>
> Publicar uma função leva segundos, e quebrar todos os assinantes também. Este texto monta a **publicação gradual**, que mostra a versão nova a poucos, e as medidas que dizem se ela presta.

> [!analogia] O sabor novo em uma loja
>
> A Jandira inventou a cesta com queijo. Em vez de trocar **todas** as lojas na segunda, pôs em **uma de dez**. Se as pessoas devolverem, ela recolhe de uma loja só. Se gostarem, na terça está em todas.

```animacao
sabor-novo-em-uma-loja-aws
```

## O nome e a versão

Cada publicação cria uma **versão** numerada, que nunca muda. A API não conhece números. Ela chama `no-ar`, um apelido:

```hcl funcao.tf
# a API chama sempre "no-ar"; quem decide que versão é essa é a publicação
resource "aws_lambda_alias" "no_ar" {
  name             = "no-ar"
  function_name    = aws_lambda_function.clube["api"].function_name
  function_version = aws_lambda_function.clube["api"].version
  lifecycle { ignore_changes = [function_version, routing_config] }
}
```

O `ignore_changes` é importante. Sem ele, o Terraform mudaria o apelido para a versão nova **de uma vez**, e a publicação gradual não aconteceria.

## A troca

```hcl publicar.tf
# 10% dos pedidos por 5 minutos; se o alarme tocar, volta sozinho
resource "aws_codedeploy_deployment_group" "api" {
  app_name               = aws_codedeploy_app.clube.name
  deployment_group_name  = "api"
  service_role_arn       = aws_iam_role.troca.arn
  deployment_config_name = "CodeDeployDefault.LambdaCanary10Percent5Minutes"
  deployment_style {
    deployment_type   = "BLUE_GREEN"
    deployment_option = "WITH_TRAFFIC_CONTROL"
  }
  auto_rollback_configuration {
    enabled = true
    events  = ["DEPLOYMENT_FAILURE", "DEPLOYMENT_STOP_ON_ALARM"]
  }
  alarm_configuration {
    enabled = true
    alarms  = [aws_cloudwatch_metric_alarm.clube["erros-da-funcao"].alarm_name]
  }
}
```

**O que o CodeDeploy faz**

```fluxo
Divide | 10% dos pedidos vão para a versão nova
Espera | 5 minutos, olhando o alarme
Alarme quieto | 100% para a nova
Alarme tocou | 100% de volta para a antiga, sem ninguém apertar nada
```

Cinco minutos servem para quem recebe muitos pedidos. Com dez pedidos por hora, **nenhum** cairia nos 10%, e o teste não testaria nada. Publique em horário de movimento, ou faça chamadas de teste durante a janela.

## O roteiro

```bash publicar.sh
#!/usr/bin/env bash
# publica uma versão nova: 10% dos pedidos por 5 minutos, e depois todos
set -euo pipefail
bash empacotar.sh
terraform -chdir=infra apply -input=false -auto-approve        # cria a versão; o nome "no-ar" não muda

antiga=$(aws lambda get-alias --function-name clube-api --name no-ar --query FunctionVersion --output text)
nova=$(aws lambda list-versions-by-function --function-name clube-api --query 'Versions[-1].Version' --output text)
[ "$antiga" = "$nova" ] && { echo "nada mudou"; exit 0; }

receita=$(jq -nc --arg a "$antiga" --arg n "$nova" '{version: 0.0, Resources: [{api: {Type: "AWS::Lambda::Function",
  Properties: {Name: "clube-api", Alias: "no-ar", CurrentVersion: $a, TargetVersion: $n}}}]}')
troca=$(aws deploy create-deployment --application-name clube --deployment-group-name api \
  --revision "$(jq -nc --arg r "$receita" '{revisionType: "AppSpecContent", appSpecContent: {content: $r}}')" \
  --query deploymentId --output text)
echo "de $antiga para $nova"
aws deploy wait deployment-successful --deployment-id "$troca"
```

```text no emulador, com a segunda versão
de 1 para 2
```

O emulador aceita os comandos e não divide tráfego. A divisão e a volta automática são da AWS.

O pacote tem só dois arquivos, porque o `boto3` já vem no ambiente. Em uma esteira, `publicar.sh` roda no [GitHub Actions](/conceitos/github-actions-com-a-aws), depois dos testes.

## A versão velha e a nova, juntas

Durante cinco minutos, as duas leem a mesma tabela. Uma versão que **renomeia** um campo quebra a outra. O caminho seguro tem três publicações: gravar os dois nomes, ler o novo, parar de gravar o velho.

## Uma linha de log que vira métrica

```json o que a função imprimiu na rota de assinar
{
  "rota": "POST /assinatura",
  "codigo": 201,
  "ms": 17.0,
  "pedido": "471275d4-ed83-…",
  "Novas": 1,
  "Recusas": 0,
  "_aws": {
    "Timestamp": 1798878091877,
    "CloudWatchMetrics": [
      {
        "Namespace": "Clube",
        "Dimensions": [
          []
        ],
        "Metrics": [
          {
            "Name": "Novas",
            "Unit": "Count"
          },
          {
            "Name": "Recusas",
            "Unit": "Count"
          }
        ]
      }
    ]
  }
}
```

O bloco `_aws` é o [formato EMF](/conceitos/metricas-proprias-e-formato-emf-no-cloudwatch). O CloudWatch lê a linha e cria duas métricas: `Novas` e `Recusas`. A função não espera nenhuma chamada a mais.

Por que só duas? Cada métrica custa US$ 0,30 por mês, e **cada combinação** de etiqueta conta como outra. Uma etiqueta com o número do cliente criaria 5 mil métricas, US$ 1.500 por mês. O detalhe fica no log, que aceita perguntas:

```text no Logs Insights
filter ispresent(rota)
| stats count(*) as pedidos, pct(ms, 95) as p95, sum(codigo >= 400) as recusas by rota
| sort p95 desc
```

Não há e-mail, nome nem `sub` na linha.

## Os alarmes

```hcl alarmes.tf
alarmes = {
  erros-da-porta  = { ns = "AWS/ApiGateway", m = "5xx", est = "Sum", n = 3, dim = local.porta }
  demora-p95      = { ns = "AWS/ApiGateway", m = "Latency", est = "p95", n = 1500, dim = local.porta }
  erros-da-funcao = { ns = "AWS/Lambda", m = "Errors", est = "Sum", n = 0, dim = { FunctionName = "clube-api", Resource = "clube-api:no-ar" } }
  funcao-recusada = { ns = "AWS/Lambda", m = "Throttles", est = "Sum", n = 0, dim = { FunctionName = "clube-api" } }
  semana-falhou   = { ns = "AWS/Lambda", m = "Errors", est = "Sum", n = 0, dim = { FunctionName = "clube-semana" } }
}
```

- `erros-da-funcao` olha o **apelido**, e é ele que manda a publicação voltar.
- `funcao-recusada` conta os *throttles*: a função bateu no limite de execuções simultâneas. Conta nova começa com um limite baixo. [Peça aumento](/conceitos/pedir-aumento-de-limite-na-aws) **antes** da quarta-feira cheia.
- `semana-falhou` precisa de um erro só. Se ninguém notar na sexta, a quinta semana fica sem cesta.

Falta um: `Novas` igual a zero por dois dias. Nada está com erro, e ninguém consegue assinar. Um botão quebrado no site só aparece assim.

## O que quebra

| Sintoma | Causa comum | Saída |
|---|---|---|
| 500 em todas as rotas após publicar | falta um arquivo no zip | o alarme volta a versão sozinho |
| erro 5xx só no pico | limite de execuções simultâneas | aumento de limite |
| 429 | limite de 50 por segundo da porta | é a proteção; suba se o uso for legítimo |
| `AccessDeniedException` no log | rota nova usa ação que o papel não tem | acrescente a ação, e não `dynamodb:*` |
| primeiro pedido da manhã lento | [partida a frio](/conceitos/cold-start-da-lambda) | normal; meça antes de pagar para evitar |

## Desmontar

Desligue a proteção contra exclusão na tabela e no Cognito, aplique, e rode `terraform destroy`. Os grupos de log estão no Terraform e vão junto. Exporte a lista de assinantes antes: o Cognito não devolve senhas, e pessoas apagadas precisam se cadastrar de novo.

O Terraform passou pela validação e pelo planejamento:

```text terraform validate e terraform plan
Success! The configuration is valid.

Plan: 40 to add, 0 to change, 0 to destroy.
```

O próximo projeto é movido a acontecimentos, e não a pedidos: [pipeline orientado a eventos](/conceitos/eventos-na-aws-o-desenho).

> [!atencao] O alarme que não vê a versão nova
>
> Um alarme de erros com limite de 1% sobre **todos** os pedidos não toca quando a versão nova falha em 5% dos 10% dela: dá meio por cento no total. Por isso o limite aqui é zero erro em dois minutos. Se o seu sistema sempre tem algum ruído, meça a versão nova separada, pela dimensão `ExecutedVersion`.
