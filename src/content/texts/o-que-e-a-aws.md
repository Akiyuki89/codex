> [!definicao]
>
> A **AWS** (*Amazon Web Services*) é a empresa da Amazon que aluga computação pela internet. Ela começou a vender serviços em 2006 e hoje atende de uma página de paróquia a bancos e serviços de filmes.

> [!analogia] O galpão dos galpões
>
> Imagine um lugar com cozinha, câmara fria, caminhão, cofre, telefone e segurança, **tudo para alugar por minuto**. Você não leva o lugar inteiro. Leva a câmara fria e o caminhão, e devolve no fim da tarde. Quem monta a combinação é você.

```animacao
galpao-dos-galpoes-aws
```

## Como ela se organiza

**Do mundo até o seu recurso**

```fluxo
Região | um lugar do planeta, como São Paulo
Zona de disponibilidade | prédios separados dentro da região
Conta | o seu espaço fechado
Serviço | S3, EC2, Lambda
Recurso | o seu bucket, a sua máquina
```

Quase toda dúvida de iniciante é não saber em qual desses níveis está: a [região errada](/conceitos/conhecer-o-console-na-aws), a conta errada.

## Os grupos de serviços

| Grupo | Resolve | Nomes mais comuns |
|---|---|---|
| Computação | rodar programas | EC2, Lambda, ECS |
| Armazenamento | guardar arquivos | S3, EBS, EFS |
| Banco de dados | guardar e consultar dados | RDS, Aurora, DynamoDB |
| Rede | ligar e proteger | VPC, CloudFront, Route 53 |
| Integração | fazer partes conversarem | SQS, SNS, EventBridge |
| Segurança | quem pode o quê | IAM, KMS, Cognito |
| Operação | ver e automatizar | CloudWatch, CloudFormation |
| Dados e IA | analisar e prever | Athena, Glue, Bedrock |

Não decore. A página [os 30 serviços mais usados](/conceitos/os-30-servicos-da-aws-mais-usados) diz quais aprender primeiro.

## Os nomes esquisitos

- **Amazon** na frente costuma indicar um serviço que funciona sozinho: *Amazon S3*.
- **AWS** na frente costuma indicar um serviço que trabalha com outros: *AWS Lambda*. A regra tem exceções.
- *Elastic* quer dizer que estica e encolhe.
- *Simple* no nome não promete nada: o *Simple* Storage Service tem centenas de opções.

## Tudo é uma API

Não existe botão secreto. O console, a linha de comando e o seu programa mandam o **mesmo pedido** para o mesmo lugar. Isto aqui pergunta à AWS quais regiões a conta enxerga:

```bash
aws ec2 describe-regions --query 'sort(Regions[].RegionName) | [:5]' --output text
```

O que se faz com um clique se faz com uma linha, e o que se faz com uma linha se repete mil vezes igual. É daí que vem a [infraestrutura como código](/conceitos/preparacao-do-ambiente-na-aws).

## AWS e as outras

Azure, da Microsoft, e Google Cloud têm peças parecidas com outros nomes. Quem aprende uma entende a outra em semanas. Há uma [tabela de equivalências](/conceitos/tabela-de-servicos-aws-azure-e-google-cloud) e uma trilha de cada uma aqui no site.

> [!atencao] Querer aprender tudo
>
> São mais de 200 serviços, e saem centenas de novidades por ano. Nem quem trabalha na AWS conhece todos. Aprenda bem **conta, permissão, rede, um jeito de rodar código, um banco e o S3**. O resto se consulta no dia em que precisar.
