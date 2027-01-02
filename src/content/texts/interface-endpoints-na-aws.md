> [!definicao]
>
> **Interface endpoint** é uma placa de rede, dentro da sua sub-rede, que representa um serviço da AWS. O programa fala com um endereço `10.20.x.x`, e do outro lado está o Secrets Manager, o SQS ou qualquer um entre mais de cem serviços.

> [!analogia] O caixa eletrônico do mercado
>
> O banco fica no centro. Para sacar, alguém saía do mercado com o dinheiro na mão. O banco instalou um caixa eletrônico **dentro** do mercado. É o mesmo banco, com a mesma conta e a mesma senha. Só que agora ninguém pisa na rua. E o banco cobra aluguel por máquina.

```animacao
caixa-eletronico-aws
```

## Como o nome muda de lugar

O truque está no DNS. Com a opção **DNS privado** ligada, o nome de sempre passa a dar outro endereço, só para quem está na sua VPC:

**O mesmo código, dois caminhos**

```fluxo
O programa chama secretsmanager.sa-east-1.amazonaws.com
Sem endpoint, o DNS devolve um endereço público | e o pacote sai pelo NAT
Com endpoint e DNS privado, devolve 10.20.16.77 | a placa na própria sub-rede
A placa entrega ao serviço, por dentro da rede da AWS
```

A VPC precisa ter as duas opções de DNS ligadas: `enableDnsSupport` e `enableDnsHostnames`.

## Criar

Como é uma placa, ela tem [security group](/conceitos/security-groups-e-network-acls-na-aws). Ele precisa aceitar a porta **443** vinda dos programas. Esquecer isto é o erro número um: depois de ligar o endpoint, chamadas que funcionavam começam a dar *timeout*.

```bash
SG=$(aws ec2 create-security-group --vpc-id $VPC --group-name quitanda-endpoints \
  --description "Entrada dos endpoints" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id $SG --protocol tcp --port 443 \
  --source-group $SG_APP > /dev/null

aws ec2 create-vpc-endpoint --vpc-id $VPC --vpc-endpoint-type Interface \
  --service-name com.amazonaws.sa-east-1.secretsmanager \
  --subnet-ids $SUB_A $SUB_B --security-group-ids $SG --private-dns-enabled \
  --query 'VpcEndpoint.{Servico:ServiceName,DnsPrivado:PrivateDnsEnabled,Placas:length(NetworkInterfaceIds)}'
```

```json
{
    "Servico": "com.amazonaws.sa-east-1.secretsmanager",
    "DnsPrivado": true,
    "Placas": 2
}
```

Duas sub-redes, duas placas, no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Uma por zona, para que a queda de uma não leve o acesso.

## Quantos eu preciso?

Um serviço às vezes pede mais de um. Para uma sub-rede **sem NAT nenhum**:

| O que roda ali | Endpoints |
| --- | --- |
| Tarefa do Fargate | `ecr.api`, `ecr.dkr`, `logs`, e o do S3, que é [de graça](/conceitos/gateway-endpoints-na-aws) |
| Session Manager num servidor | `ssm` e `ssmmessages` |
| Programa que lê segredo e usa fila | `secretsmanager`, `sqs`, e `kms` se ele próprio decifra |
| Assumir papéis | `sts` |

## A conta: endpoint ou NAT?

Um endpoint em três zonas, com 100 GB, em 1º de janeiro de 2027:

```text Conta do mês
Interface endpoint, por AZ   2.190 horas  US$     45,99
Interface endpoint, tráfego       100 GB  US$      1,00
-------------------------------------------------------
Total do mês                              US$     46,99
```

Os preços por GB explicam a decisão: US$ 0,01 no endpoint contra US$ 0,093 no NAT. Quantos GB por mês pagam o aluguel de **um** endpoint em três zonas?

```bash
python3 -c 'print(round(3*730*0.021 / (0.093-0.01)), "GB por mês")'
```

```text saída
554 GB por mês
```

Acima disso, ele se paga, para quem já tem NAT. Abaixo, é gasto feito por segurança, e não por economia.

```ramos
Qual é a sua rede?
Precisa de internet, e fala pouco com serviços da AWS -> Fique só com o NAT
Precisa de internet, e manda muito log ou imagem -> NAT mais o endpoint do serviço pesado
Não pode ter internet, por norma -> Endpoints para tudo, sem NAT
Ambiente de teste -> Endpoint numa zona só, ou nenhum
```

Com muitas VPCs, dá para pôr os endpoints numa só e as outras chegarem por ela. A conta aparece em [rede central para várias contas](/conceitos/rede-central-para-varias-contas-na-aws).

## Política do endpoint

Aceita uma política, como o de gateway. A mais útil limita a identidades da sua organização, com `aws:PrincipalOrgID`. Assim uma credencial de fora, plantada num servidor seu, não serve para nada ali.

## Detalhes

- Cada placa começa com 10 Gbps e sobe até 100 Gbps.
- Ela não responde a `ping`. Teste com `nc -zv nome 443`.
- Desde o fim de 2025 alguns serviços aceitam endpoint para **outra região**. Há cobrança do tráfego entre regiões.
- Um por zona, no máximo, para cada endpoint.

> [!nao] O do S3 tem uma pegadinha
>
> O S3 também existe como interface endpoint, pago. Se você ligar o DNS privado nele sem a opção "só para o resolver de entrada", o tráfego da própria VPC sai do caminho gratuito e entra no pago.

> [!atencao] O endpoint muda a rede inteira
>
> Com o DNS privado, **todos** os programas da VPC passam a usar o endpoint naquele instante, inclusive os que ninguém lembrou. Antes de ligar, abra o security group dele para toda a faixa da VPC, confira, e só depois aperte.
