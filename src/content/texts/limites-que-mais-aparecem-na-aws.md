> [!definicao]
>
> Todo serviço da AWS tem **limites**. Uns são cotas, que você pede para aumentar. Outros são fixos, e obrigam a mudar o desenho. Os fixos importam mais, e convém conhecê-los **antes** de escolher.

> [!analogia] O elevador e a porta
>
> O elevador leva seis pessoas. Vieram doze? Peça ao síndico para ligar o segundo: isso é uma **cota**. A porta tem 80 centímetros, e o sofá tem 95? Ninguém aumenta a porta. Ou você compra outro sofá, ou o sobe pela janela: isso é um **limite fixo**.

```animacao
elevador-e-porta-aws
```

## Os que mudam o desenho

Nenhum destes aumenta a pedido.

| Serviço | Limite | Passou? |
|---|---|---|
| Lambda | 30 minutos por execução | Fargate, ou dividir em partes |
| Lambda | 6 MB por chamada que espera a resposta | mandar o arquivo direto ao S3 |
| API Gateway (HTTP) | 30 segundos por resposta | responder "recebi" e avisar depois |
| API Gateway | 10 MB por pedido | URL assinada do S3 |
| DynamoDB | 400 KB por item | dividir, ou guardar no S3 |
| DynamoDB | por partição: 3.000 unidades de leitura e 1.000 de gravação por segundo | espalhar a chave |
| SQS | 1 MB por mensagem | guardar no S3 e mandar o endereço |
| SQS | 14 dias guardada, 12 horas invisível, 15 minutos de atraso | Step Functions, ou um agendamento |
| EventBridge | 10 eventos e 1 MB por chamada | vários pedidos |
| EventBridge | 5 alvos por regra | outra regra igual, ou um tópico do SNS |
| Step Functions | 256 KB entre um passo e outro | endereço do S3 |
| Step Functions | 25 mil acontecimentos por execução | dividir em execuções filhas |
| S3 | 50 TB por objeto, 10 mil partes por envio | partes maiores |
| CloudFront | 50 GB por resposta guardada em cache | pedir em pedaços |
| Secrets Manager | 64 KB por segredo | S3 cifrado |

O SNS aceita 256 KB por padrão, e o tópico pode ser ajustado para até 1 MB.

O prazo de 29 segundos da API **REST** é uma exceção: em API regional ou privada, dá para pedir aumento, em troca de menos chamadas por segundo.

## Rede

| O que | Padrão | Aumenta? |
|---|---|---|
| VPCs por região | 5 | sim |
| Sub-redes por VPC | 200 | sim |
| Endereços elásticos por região | 5 | sim |
| NAT Gateways por zona | 5 | sim |
| Rotas por tabela | 500 | sim, até 1.000 |
| Regras por NACL, em cada direção | 20 | sim, até 40 |
| Regras por security group, em cada direção | 60 | sim |
| Security groups por placa de rede | 5 | sim, até 16 |
| Endereços perdidos por sub-rede | 5 | não |

## Balanceador e borda

| O que | Padrão | Aumenta? |
|---|---|---|
| Application Load Balancers por região | 50 | sim |
| Regras por ALB | 100 | sim |
| Certificados por ALB, fora o padrão | 25 | sim |
| Destinos por ALB | 1.000 | sim |
| Distribuições do CloudFront por conta | 500 | sim |
| Comportamentos por distribuição | 75 | sim |
| Espera pela resposta da origem | 1 a 120 segundos | a pedido |

## Identidade

| O que | Padrão | Máximo |
|---|---|---|
| Papéis por conta | 1.000 | 10.000 |
| Políticas gerenciadas por papel | 20 | 25 |
| Políticas gerenciadas por usuário | 10 | 20 |
| Tamanho de uma política gerenciada | 6.144 letras | o mesmo |
| Política de confiança do papel | 2.048 letras | 8.192 |
| Sessão de um papel | 1 hora | 12 horas |

O IAM não conta espaços. Estourou? Quase sempre a lista de ações pode virar um padrão, ou o papel faz coisas demais.

## Computação e banco

| O que | Padrão | Aumenta? |
|---|---|---|
| Execuções simultâneas da Lambda, por região | 1.000 | sim |
| vCPUs do Fargate ao mesmo tempo | 6, e sobe sozinho com o uso | sim |
| Contêineres por definição de tarefa do ECS | 10 | não |
| Instâncias do RDS por região | 40 | sim |
| Réplicas de leitura por banco do RDS | 15 | sim |
| Snapshots manuais do RDS | 100 | sim |
| Buckets do S3 por conta | 10.000 | sim |

O número de **conexões** do PostgreSQL no RDS depende da memória: a fórmula padrão é a memória em bytes dividida por 9.531.392, com teto de 5.000.

```py conexoes.py
for nome, gb in (("db.t4g.micro", 1), ("db.t4g.medium", 4), ("db.m8g.large", 8), ("db.r8g.xlarge", 32)):
    print(f"{nome:<15} {gb:>3} GB   até {min(int(gb * 2**30 / 9531392), 5000):>5} conexões")
```

```text pela fórmula; o real é um pouco menor, porque o sistema usa parte da memória
db.t4g.micro      1 GB   até   112 conexões
db.t4g.medium     4 GB   até   450 conexões
db.m8g.large      8 GB   até   901 conexões
db.r8g.xlarge    32 GB   até  3604 conexões
```

Uma Lambda com 1.000 cópias derruba todos esses. Veja [RDS Proxy](/conceitos/rds-proxy).

## Infraestrutura como código

| O que | Limite |
|---|---|
| Recursos por pilha do CloudFormation | 500 |
| Modelo mandado no pedido | 51.200 bytes; pelo S3, 1 MB |
| Parâmetros, e saídas, por pilha | 200 de cada |

## Ver o número da sua conta

```bash
aws service-quotas list-service-quotas --service-code vpc \
  --query 'Quotas[].[QuotaName,Value,Adjustable]' --output table
aws service-quotas request-service-quota-increase --service-code vpc --quota-code L-F678F1CE --desired-value 10
```

O `L-F678F1CE` é "VPCs por região". O pedido pode levar de minutos a dias. Faça com **semanas** de antecedência se houver um lançamento marcado.

> [!atencao] A cota da outra conta
>
> O teste de carga passou em homologação. Em produção, falhou com um décimo do movimento: conta nova, cota inicial menor. Cada conta e cada **região** tem as suas. Confira as da produção, e da região reserva, antes do dia.
