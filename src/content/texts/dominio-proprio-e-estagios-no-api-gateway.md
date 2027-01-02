> [!definicao]
>
> Toda API nasce com um endereço como `https://a1b2c3.execute-api.sa-east-1.amazonaws.com/producao`. Ele funciona, e prende você: se a API for recriada, muda. O **domínio próprio** põe um nome seu na frente. O **estágio** (*stage*) é o último pedaço do endereço: uma publicação da API, com a sua configuração.

> [!analogia] Duas portas na mesma rua
>
> A loja mudou de prédio três vezes, e os clientes nunca souberam. O que eles conhecem é "**Rua das Flores, 10**". Dentro, a placa aponta: entrada 1 para o balcão antigo, entrada 2 para o novo. Quando o balcão antigo fechar, a dona muda a placa. Ninguém precisa decorar outro endereço.

```animacao
rua-das-flores-aws
```

## Por que pagar o trabalho agora

O endereço da API vai parar em aplicativo instalado no celular de cliente, em planilha de parceiro e em configuração de maquininha. Trocar depois é impossível. Com o domínio próprio, você muda a API, a região ou até o produto por trás, e o nome continua.

O domínio próprio não tem cobrança própria. O [certificado público do ACM](/conceitos/aws-certificate-manager) é grátis. Paga-se a zona de DNS no [Route 53](/conceitos/amazon-route-53).

## Montar

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "zona_id" { type = string }
variable "api_v1" { type = string }
variable "api_v2" { type = string }

resource "aws_acm_certificate" "api" {
  domain_name       = "api.quitanda.com.br"
  validation_method = "DNS"
  lifecycle { create_before_destroy = true }
}

resource "aws_route53_record" "prova" {
  for_each = {
    for o in aws_acm_certificate.api.domain_validation_options : o.domain_name => o
  }
  zone_id = var.zona_id
  name    = each.value.resource_record_name
  type    = each.value.resource_record_type
  records = [each.value.resource_record_value]
  ttl     = 300
}

resource "aws_acm_certificate_validation" "api" {
  certificate_arn         = aws_acm_certificate.api.arn
  validation_record_fqdns = [for r in aws_route53_record.prova : r.fqdn]
}

resource "aws_apigatewayv2_domain_name" "api" {
  domain_name = "api.quitanda.com.br"
  domain_name_configuration {
    certificate_arn = aws_acm_certificate_validation.api.certificate_arn
    endpoint_type   = "REGIONAL"
    security_policy = "TLS_1_2"
  }
}

resource "aws_apigatewayv2_api_mapping" "v1" {
  api_id          = var.api_v1
  domain_name     = aws_apigatewayv2_domain_name.api.id
  stage           = "$default"
  api_mapping_key = "v1"
}

resource "aws_apigatewayv2_api_mapping" "v2" {
  api_id          = var.api_v2
  domain_name     = aws_apigatewayv2_domain_name.api.id
  stage           = "$default"
  api_mapping_key = "v2"
}

resource "aws_route53_record" "api" {
  zone_id = var.zona_id
  name    = "api.quitanda.com.br"
  type    = "A"
  alias {
    name                   = aws_apigatewayv2_domain_name.api.domain_name_configuration[0].target_domain_name
    zone_id                = aws_apigatewayv2_domain_name.api.domain_name_configuration[0].hosted_zone_id
    evaluate_target_health = false
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

```arvore
api.quitanda.com.br
├── v1/ # mapeado para a API antiga
│   └── pedidos
└── v2/ # mapeado para a API nova
    └── pedidos
```

## Os quatro enganos

| Sintoma | Causa |
| --- | --- |
| O certificado não aparece na lista | Está em outra região. API regional pede o da **mesma** região. A *edge-optimized* pede `us-east-1` |
| `403 {"message":"Forbidden"}` no domínio, e o endereço feio funciona | Falta o **mapeamento** do caminho |
| O nome não abre em lugar nenhum | O DNS aponta para o endereço `execute-api`. Tem de apontar para o `target_domain_name` do domínio |
| O certificado fica em `PENDING_VALIDATION` | O registro de prova não está no DNS. Se um `CAA` restringe quem emite, inclua a Amazon |

Depois de o nome funcionar, **feche a porta dos fundos**. O endereço `execute-api` continua aberto, e por ele o pedido escapa do que você pôs no domínio, como o certificado de cliente:

```bash
aws apigatewayv2 update-api --api-id ID --disable-execute-api-endpoint
```

## Estágios

Na REST API, cada publicação gera um retrato, e o estágio aponta para um deles. Voltar atrás é apontar para o anterior:

```bash estagio.sh
ID=$(aws apigateway get-rest-apis --query 'items[0].id' --output text)

V1=$(aws apigateway create-deployment --rest-api-id $ID --stage-name producao \
  --description "frete fixo" --query id --output text)
sleep 1
V2=$(aws apigateway create-deployment --rest-api-id $ID --stage-name producao \
  --description "frete por bairro" --query id --output text)

onde(){ aws apigateway get-deployment --rest-api-id $ID --query description --output text \
  --deployment-id $(aws apigateway get-stage --rest-api-id $ID --stage-name producao \
                      --query deploymentId --output text); }

echo "no ar: $(onde)"
aws apigateway update-stage --rest-api-id $ID --stage-name producao \
  --patch-operations op=replace,path=/deploymentId,value=$V1 >/dev/null
echo "depois de voltar: $(onde)"
```

```text saída, de um emulador
no ar: frete por bairro
depois de voltar: frete fixo
```

Cada estágio tem ajustes próprios: limites, registros, cache e **variáveis**, que servem para apontar cada um para um [alias da Lambda](/conceitos/versoes-aliases-e-publicacao-gradual-na-lambda). A REST API também faz canário no estágio, mandando uma parte dos pedidos para a publicação nova.

Na HTTP API existe o estágio `$default`, que não aparece no endereço, e pode publicar a cada mudança com `auto_deploy`.

## Estágio não é ambiente

Muita gente cria `dev`, `homologacao` e `producao` como estágios da mesma API. Eles dividem a definição das rotas, os autorizadores, a [cota da conta](/conceitos/limites-chaves-e-planos-de-uso-no-api-gateway) e a permissão de quem mexe. Um engano em `dev` alcança produção. Prefira **uma API por ambiente**, em contas separadas, criadas pelo mesmo [código do Terraform](/conceitos/ambientes-no-terraform).

## Duas versões ao mesmo tempo

```ramos
Como mover os clientes?
Cada um troca quando quiser -> Caminhos /v1 e /v2, e uma data de fim avisada
Só alguns parceiros, para testar -> Regra de roteamento por cabeçalho, na REST API
Uma porcentagem, sem ninguém saber -> Canário do estágio, ou registro com peso no DNS
Mudança que não quebra ninguém -> Não crie versão. Publique
```

As **regras de roteamento** são recentes e valem para REST API. Elas olham até dois cabeçalhos e o começo do caminho, em ordem de prioridade. Com isso, `x-parceiro: mercado` vai para a API nova, e o resto fica na antiga, **sem mudar o endereço** de ninguém.

## Certificado de cliente

Para conversa entre empresas, o domínio aceita **mTLS**: o parceiro também apresenta um certificado. Você guarda no S3 a lista das autoridades aceitas. Quem não apresenta nem chega ao API Gateway. Não esqueça do `disable-execute-api-endpoint`, ou a porta dos fundos dispensa o certificado.

> [!nao] O DNS demora a esquecer
>
> Ao trocar de domínio ou de API, quem já consultou o nome usa a resposta antiga até o prazo acabar. Com registro do tipo alias no Route 53, são 60 segundos. Operadoras e aplicativos às vezes guardam por mais tempo.

> [!atencao] Ponha a versão desde o primeiro dia
>
> Custa uma linha começar com `/v1`. Acrescentar depois que há clientes sem versão no caminho obriga a manter a raiz viva para sempre.
