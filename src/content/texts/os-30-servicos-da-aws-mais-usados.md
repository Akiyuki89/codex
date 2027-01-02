> [!definicao]
>
> A AWS tem mais de 200 serviços. Estes **30** cobrem quase tudo o que você vai encontrar em um projeto comum, divididos em três levas.

> [!analogia] A caixa de ferramentas
>
> O encanador tem trezentas peças na oficina. Na mochila, leva **dez**, e resolve quase toda visita. Quando precisa da décima primeira, volta e busca. Ele não aprendeu as trezentas antes de atender a primeira cliente.

```animacao
mochila-do-encanador-aws
```

## Primeira leva: os dez da mochila

| Serviço | Em uma frase |
|---|---|
| [IAM](/conceitos/iam-na-aws) | diz quem pode fazer o quê |
| [VPC](/conceitos/o-que-e-uma-vpc) | a sua rede particular |
| [S3](/conceitos/amazon-s3) | guarda arquivos sem limite |
| [EC2](/conceitos/criar-a-primeira-instancia-no-ec2) | computador alugado |
| [Lambda](/conceitos/aws-lambda) | roda uma função quando alguém chama |
| [ECS com Fargate](/conceitos/containers-sem-servidor-aws-fargate) | roda contêineres sem cuidar de máquina |
| [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) | PostgreSQL ou MySQL cuidado pela AWS |
| [DynamoDB](/conceitos/tabelas-itens-e-chaves-no-dynamodb) | tabela por chave, rápida em qualquer tamanho |
| [CloudWatch](/conceitos/metricas-do-cloudwatch) | números, registros e alarmes |
| [CloudFormation](/conceitos/aws-cloudformation) | cria tudo isso a partir de um arquivo |

## Segunda leva: o sistema cresce

| Serviço | Em uma frase |
|---|---|
| [ALB](/conceitos/application-load-balancer-alb) | divide as visitas entre máquinas |
| [CloudFront](/conceitos/amazon-cloudfront) | entrega conteúdo de perto |
| [Route 53](/conceitos/amazon-route-53) | transforma nome em endereço |
| [Certificate Manager](/conceitos/aws-certificate-manager) | o cadeado do site, grátis |
| [API Gateway](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway) | porta de entrada de APIs |
| [SQS](/conceitos/filas-standard-e-fifo-no-sqs) | fila: guarda o trabalho até alguém fazer |
| [SNS](/conceitos/topicos-e-assinaturas-no-sns) | avisa muitos de uma vez |
| [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge) | entrega eventos conforme regras, e agenda tarefas |
| [Secrets Manager](/conceitos/aws-secrets-manager) | guarda senhas de sistemas |
| [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito) | cadastro e login dos seus clientes |

## Terceira leva: o sistema fica sério

| Serviço | Em uma frase |
|---|---|
| [KMS](/conceitos/chaves-gerenciadas-pela-aws-e-por-voce) | chaves de criptografia |
| [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) | quem fez o quê na conta |
| [GuardDuty](/conceitos/amazon-guardduty) | avisa de comportamento suspeito |
| [WAF](/conceitos/aws-waf) | filtra pedidos maliciosos |
| [Organizations](/conceitos/aws-organizations) | administra várias contas |
| [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions) | coordena passos que podem falhar |
| [ElastiCache](/conceitos/valkey-redis-oss-e-memcached-no-elasticache) | memória rápida na frente do banco |
| [ECR](/conceitos/enviar-e-baixar-imagens-no-ecr) | guarda imagens de contêiner |
| [Athena](/conceitos/sql-direto-no-s3) | consulta arquivos do S3 com SQL |
| [Bedrock](/conceitos/modelos-por-api-no-bedrock) | modelos de IA por API |

## Um sistema comum, com as peças

**Uma compra na quitanda**

```fluxo
Route 53 e CloudFront | o cliente abre o site
ALB | escolhe uma máquina livre
ECS | roda a aplicação
RDS | grava o pedido
SQS | guarda o aviso para depois
Lambda e SES | mandam o e-mail
```

Nove serviços, todos das duas primeiras levas. IAM e CloudWatch estão por baixo de cada caixa.

> [!atencao] Escolher pelo nome novo
>
> Serviço recém-lançado aparece em palestra, e ainda não aparece nas respostas quando algo quebra às 3 da manhã. Para o coração do sistema, prefira o que tem **dez anos de uso**. Guarde a novidade para uma parte que pode falhar.
