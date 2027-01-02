> [!definicao]
>
> Uma [Lambda](/conceitos/memoria-tempo-limite-e-concorrencia-na-lambda) comum enxerga a internet. Ao ser ligada a uma **VPC**, para alcançar um banco privado, ela passa a usar só os caminhos daquela rede. Se não houver saída, toda chamada para fora fica esperando uma resposta que não vem, até o tempo acabar.

> [!analogia] O condomínio de um portão só
>
> Você se muda para um condomínio fechado para ficar **ao lado do banco**. Ótimo: o banco está na esquina. Mas o condomínio não tem portão para a rua. O entregador que você chamou não chega, e ninguém telefona para avisar. Você só fica na sala, **esperando**.

```animacao
portao-do-condominio-aws
```

## O sintoma

```text nos registros da função
Task timed out after 6.00 seconds
```

Nenhuma exceção, nenhuma linha do seu código. A última coisa registrada é a anterior à chamada. Funcionava ontem, e a única mudança foi "ligar na VPC para usar o RDS".

## Reproduzir

Esta função tenta abrir uma conexão com um endereço que não responde. É o mesmo silêncio de uma rede sem rota:

```py app.py
import os
import socket

def handler(evento, contexto):
    limite = evento.get("limite")
    print(f"conectando, limite de {limite} s")
    socket.create_connection((os.environ["BANCO"], 5432), timeout=limite)
```

```text sem limite próprio, com a função configurada para 6 segundos
conectando, limite de None s
REPORT Duration: 6000.00 ms	Billed Duration: 6000 ms
Task timed out after 6.00 seconds
```

```text com limite de 2 segundos na conexão
conectando, limite de 2 s
REPORT Duration: 2034.12 ms	Billed Duration: 2035 ms
TimeoutError: timed out socket.create_connection((os.environ["BANCO"], 5432), timeout=limite)
```

As duas falham. A segunda diz **onde**, custa um terço e sobra tempo para tentar de novo. Ponha limite de conexão em tudo:

```py no boto3
from botocore.config import Config
import boto3

cfg = Config(connect_timeout=2, read_timeout=5, retries={"mode": "standard", "total_max_attempts": 3})
segredos = boto3.client("secretsmanager", config=cfg)
```

O padrão do boto3 é esperar **60 segundos** para conectar. Em uma função de 10, o padrão nunca chega a falar.

## Quem a função queria alcançar?

```ramos
Qual é o destino da chamada?
O banco, dentro da mesma VPC -> security group: o do banco precisa aceitar o da função
S3 ou DynamoDB -> gateway endpoint: de graça, na tabela de rotas
Secrets Manager, SQS, Bedrock e outros da AWS -> interface endpoint, ou NAT
Uma API de pagamento na internet -> NAT Gateway em sub-rede pública
Ninguém dentro da VPC -> tire a função da VPC
```

A última resposta é a mais esquecida. Muita função foi posta na VPC "por segurança", sem usar nada de lá. Fora da VPC, ela não recebe conexão de ninguém do mesmo jeito. Ligue só quando houver um recurso privado para alcançar.

## A armadilha da sub-rede pública

Muita gente põe a função em uma sub-rede **pública**, com saída para a internet, e continua sem internet. O motivo: a função na VPC recebe só um **IP privado**. A porta da internet exige IP público, e a função não pode ter um.

**O caminho que funciona**

```fluxo
A função, em uma sub-rede privada | só IP privado
A tabela de rotas dela | 0.0.0.0/0 aponta para o NAT
O NAT Gateway, em uma sub-rede pública | tem IP público
O internet gateway | a porta da VPC
A API de pagamento | vê o IP do NAT
```

## Confirmar em três comandos

```bash exemplo para a sua conta
# 1. a função está em VPC? em quais sub-redes?
aws lambda get-function-configuration --function-name quitanda-pedidos \
  --query 'VpcConfig.[VpcId, SubnetIds, SecurityGroupIds]'

# 2. para onde essas sub-redes mandam o que é de fora?
aws ec2 describe-route-tables --filters Name=association.subnet-id,Values="$SUBREDE" \
  --query 'RouteTables[].Routes[].[DestinationCidrBlock, NatGatewayId, GatewayId]' --output table

# 3. há endpoint para o serviço que ela usa?
aws ec2 describe-vpc-endpoints --filters Name=vpc-id,Values="$VPC" \
  --query 'VpcEndpoints[].[ServiceName, VpcEndpointType, State]' --output table
```

Se o segundo voltar **vazio**, a sub-rede usa a tabela principal da VPC. Procure por ela com o filtro `association.main`. Uma rota para `igw-` ali é a armadilha de cima.

Rota certa e ainda trava? O próximo suspeito é o **security group**: o da função precisa deixar sair, e o do banco precisa deixar entrar. O [Reachability Analyzer](/conceitos/descobrir-por-que-nao-conecta-reachability-analyzer-na-aws) diz em qual peça o caminho para.

## O preço de cada saída

```text NAT em duas zonas, com 50 GB
NAT Gateway, ligado   1.460 horas  US$    135,78
NAT Gateway, tráfego        50 GB  US$      4,65
------------------------------------------------
Total do mês                       US$    140,43
```

```text um endpoint para o Secrets Manager, em duas zonas
Interface endpoint, por AZ   1.460 horas  US$     30,66
Interface endpoint, tráfego         1 GB  US$      0,01
-------------------------------------------------------
Total do mês                              US$     30,67
```

Com um ou dois serviços da AWS, o endpoint ganha. Com cinco, o NAT empata e ainda atende a internet. Preços de janeiro de 2027.

## Parece rede, e não é

| Sinal | Causa provável |
|---|---|
| Só a **primeira** chamada passa do tempo | partida fria com preparo pesado; aumente a memória |
| Trava só sob carga | o banco está [sem conexões](/conceitos/disco-cheio-e-banco-sem-conexao-na-aws) |
| `UnknownHostException` ou `getaddrinfo` | DNS: a VPC está sem resolução de nomes, ou o nome está errado |
| Timeout redondo na API, e a função terminou bem | quem desistiu foi o API Gateway, que espera menos |

> [!atencao] Aumentar o tempo limite
>
> De 6 para 60 segundos, o erro continua e cada falha custa dez vezes mais. Com muitas chamadas, as funções presas ocupam a [concorrência](/conceitos/concorrencia-reservada-e-provisionada-na-aws) da conta inteira, e sistemas que nada tinham com isso começam a falhar. Sem entender o silêncio, diminua o limite em vez de subir.
