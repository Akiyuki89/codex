> [!definicao]
>
> **Tabela de rotas** é uma lista de linhas "destino → próxima parada". Cada sub-rede usa uma. Quando um pacote sai de um servidor, a AWS procura nela a linha que combina com o endereço de destino.

> [!analogia] As placas do corredor
>
> No corredor do mercado há placas: "Frutas: à esquerda", "Peixe: fundo", "Demais setores: saída". Quem procura peixe segue a placa do peixe, mesmo que "demais setores" também sirva. A placa que fala **exatamente** do que você quer manda mais que a genérica.

```animacao
placas-do-corredor-aws
```

## A que já vem escrita

Toda tabela nasce com uma linha `local`, que cobre a faixa da VPC. É por ela que qualquer sub-rede alcança qualquer outra, **sem configuração nenhuma**. No [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), criamos uma tabela pública: a linha local mais a linha da rua.

```bash
RT=$(aws ec2 create-route-table --vpc-id $VPC --query RouteTable.RouteTableId --output text)

aws ec2 create-route --route-table-id $RT --destination-cidr-block 0.0.0.0/0 --gateway-id $IGW > /dev/null
aws ec2 associate-route-table --route-table-id $RT --subnet-id $SUB > /dev/null

aws ec2 describe-route-tables --route-table-ids $RT --output table \
  --query 'RouteTables[].Routes[].{Destino:DestinationCidrBlock,Parada:GatewayId,Estado:State}'
```

```text saída
-----------------------------------------------------
|                DescribeRouteTables                |
+---------------+---------+-------------------------+
|    Destino    | Estado  |         Parada          |
+---------------+---------+-------------------------+
|  10.20.0.0/16 |  active |  local                  |
|  0.0.0.0/0    |  active |  igw-8a1ccb017f60f385e  |
+---------------+---------+-------------------------+
```

A partir do `associate-route-table`, aquela sub-rede é **pública**. Foi a única coisa que mudou.

## A mais específica vence

Um endereço pode combinar com várias linhas. `10.20.5.9` combina com `10.20.0.0/16` e também com `0.0.0.0/0`. Ganha quem tem a **barra maior**, porque descreve melhor o destino. A ordem das linhas não importa.

Este programa faz a mesma escolha que o roteador da VPC:

```py rota.py
import ipaddress

tabela = {
    "10.20.0.0/16": "local",
    "10.0.0.0/8": "transit gateway (outras redes)",
    "10.50.0.0/16": "peering com o parceiro",
    "0.0.0.0/0": "NAT gateway",
}

def proxima_parada(destino):
    ip = ipaddress.ip_address(destino)
    servem = [f for f in tabela if ip in ipaddress.ip_network(f)]
    melhor = max(servem, key=lambda f: ipaddress.ip_network(f).prefixlen)
    return f"{destino:<13} servem {len(servem)}, vence {melhor:<13} -> {tabela[melhor]}"

for d in ["10.20.5.9", "10.50.1.1", "10.99.0.7", "142.250.0.1"]:
    print(proxima_parada(d))
```

```bash
python3 rota.py
```

```text saída
10.20.5.9     servem 3, vence 10.20.0.0/16  -> local
10.50.1.1     servem 3, vence 10.50.0.0/16  -> peering com o parceiro
10.99.0.7     servem 2, vence 10.0.0.0/8    -> transit gateway (outras redes)
142.250.0.1   servem 1, vence 0.0.0.0/0     -> NAT gateway
```

## Para onde uma linha pode apontar

| Próxima parada | Começa com | Leva a |
| --- | --- | --- |
| `local` | | Dentro da própria VPC |
| [Internet Gateway](/conceitos/internet-gateway-na-aws) | `igw-` | Internet, nos dois sentidos |
| [NAT Gateway](/conceitos/nat-gateway-na-aws) | `nat-` | Internet, só de dentro para fora |
| [Gateway endpoint](/conceitos/gateway-endpoints-na-aws) | `vpce-` | S3 e DynamoDB, sem passar pela internet |
| [Peering](/conceitos/vpc-peering) | `pcx-` | Uma outra VPC |
| [Transit Gateway](/conceitos/aws-transit-gateway) | `tgw-` | Muitas VPCs e o escritório |
| Interface de rede | `eni-` | Um servidor que inspeciona o tráfego |

## Quantas tabelas criar

```arvore
Tabelas-da-quitanda
├── principal # só a linha local. Ninguém é associado a ela de propósito
├── pública # 0.0.0.0/0 para o Internet Gateway. Uma serve às três zonas
├── app-a # 0.0.0.0/0 para o NAT da zona A
├── app-b # 0.0.0.0/0 para o NAT da zona B
├── app-c # 0.0.0.0/0 para o NAT da zona C
└── dados # só a linha local, mais o S3 se o banco exportar arquivos
```

As de aplicação são três porque cada zona usa **o NAT da própria zona**. Com uma tabela só, a queda da zona A derruba a saída das três, e o tráfego entre zonas ainda entra na fatura. (Com o [NAT regional](/conceitos/nat-gateway-na-aws), uma basta.)

Por que deixar a principal vazia: sub-rede nova, sem associação, cai nela. Se a principal tiver a linha da rua, todo esquecimento vira uma sub-rede pública.

## A rota que aponta para o nada

Quando você apaga um NAT, a linha **fica**. O estado dela passa a ser `blackhole`, buraco negro: o pacote entra e some, sem mensagem de erro. No programa, aparece só como demora e *timeout*. Este filtro acha todas da região:

```bash
aws ec2 describe-route-tables --filters Name=route.state,Values=blackhole \
  --query 'RouteTables[].RouteTableId' --output text
```

Rode depois de qualquer faxina. Nada impresso é o que se quer.

## Repetir o destino não pode

```bash
aws ec2 create-route --route-table-id $RT --destination-cidr-block 0.0.0.0/0 --gateway-id $IGW
```

```text saída
aws: [ERROR]: An error occurred (RouteAlreadyExists) when calling the CreateRoute operation: The route identified by 0.0.0.0/0 already exists
```

Para mudar a parada, o comando é `replace-route`. Ele troca sem deixar a sub-rede um instante sem caminho.

## Números

São 200 tabelas por VPC e **500 linhas** por tabela (até 1.000 com pedido, com perda de desempenho). Rotas aprendidas de uma VPN têm conta separada: 100, sem aumento.

Tabela de rotas não custa nada.

> [!nao] A volta também precisa de rota
>
> Cada sentido consulta a tabela da sub-rede **de onde sai**. Entre duas VPCs ligadas, escrever a linha só de um lado é o erro mais comum: a pergunta chega, e a resposta não sabe voltar.

> [!atencao] Rota não é filtro
>
> Tirar uma linha impede o caminho para a sub-rede inteira. Para dizer "este servidor pode, aquele não", use [security groups](/conceitos/security-groups-e-network-acls-na-aws).
