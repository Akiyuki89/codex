> [!definicao]
>
> Uma **zona de disponibilidade** (AZ) é um ou mais datacenters com **energia, refrigeração e rede próprias**, dentro de uma região. As zonas ficam a quilômetros umas das outras: longe para não inundar juntas, perto para responder em poucos milissegundos.

> [!analogia] Ovos em três geladeiras
>
> A Jandira tem 300 ovos. Se guardar todos em **uma geladeira** e ela queimar, acabou o café da manhã da clientela. Com três geladeiras em **três casas da mesma rua**, cada uma com a própria tomada, queima uma e sobram 200 ovos.

```animacao
ovos-em-tres-geladeiras-aws
```

## O desenho

```arvore
regiao-sa-east-1/ # São Paulo
├── sa-east-1a/ # prédios, energia e rede próprias
├── sa-east-1b/ # a quilômetros dali
└── sa-east-1c/ # ligadas por fibra da própria AWS
```

Toda região comum nova nasce com **três** zonas ou mais.

## Quem mora em zona

| Mora em uma zona | Já se espalha sozinho |
|---|---|
| máquina EC2 | S3 (três zonas ou mais) |
| disco EBS | DynamoDB |
| sub-rede | SQS, SNS e Lambda |
| banco RDS comum | balanceador, se você der duas ou mais sub-redes |

Os da esquerda são **seu trabalho**. Duas máquinas na mesma zona não protegem da queda da zona. É por isso que se fala em [Multi-AZ](/conceitos/multi-az-e-replicas-de-leitura-no-rds).

## Quantas máquinas em cada uma

Você precisa de 6 máquinas no pico e quer aguentar a perda de uma zona:

| Zonas | Por zona | Total pago | Sobra se cair uma |
|---|---|---|---|
| 2 | 6 | 12 | 6 |
| 3 | 3 | 9 | 6 |

Com três zonas, a folga custa **menos**: 9 máquinas em vez de 12. Essa conta é a razão de "três zonas" ser o padrão.

## A letra engana

A zona `sa-east-1a` da sua conta pode ser outro prédio na conta do vizinho. A AWS embaralha as letras para que todo mundo não vá para a "a". O nome que não muda é o **ID da zona**:

```bash
aws ec2 describe-availability-zones --region sa-east-1 \
  --query 'AvailabilityZones[].[ZoneName, ZoneId]' --output text
```

```text saída
sa-east-1a	sae1-az1
sa-east-1b	sae1-az2
sa-east-1c	sae1-az3
```

Use o ID quando duas contas precisam combinar "fiquem no mesmo prédio".

## O preço de conversar

Dado que passa de uma zona para outra custa US$ 0,01 por GB **em cada sentido**. É pouco, até um serviço falante trocar terabytes com o banco que mora ao lado. Mesmo assim, não junte tudo em uma zona para economizar: o [custo de parar](/conceitos/quanto-tempo-parado-e-quanto-dado-perdido-na-aws) é maior.

> [!atencao] Multi-AZ no desenho, uma zona no banco
>
> O desenho mostra três zonas, com máquinas em todas. O banco é um só, em `sa-east-1a`. Quando essa zona cai, as máquinas das outras duas ficam de pé **sem ter com quem falar**. A disponibilidade do sistema é a da parte mais frágil.
