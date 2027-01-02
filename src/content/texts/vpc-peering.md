> [!definicao]
>
> **VPC peering** é uma ligação direta entre duas VPCs. Depois de feita, um servidor de uma fala com um da outra pelo endereço interno, como se fossem vizinhos.

> [!analogia] A porta entre dois apartamentos
>
> Duas irmãs moram em apartamentos colados e abriram uma porta na parede. Uma entra na sala da outra sem passar pela rua. Mas a porta é **entre as duas**. A amiga que mora do outro lado do segundo apartamento não ganha passagem até o primeiro. Se as três quiserem se visitar, são três portas.

```animacao
porta-entre-apartamentos-aws
```

## Três passos, e o terceiro é o esquecido

Um lado pede, o outro aceita, e **os dois** escrevem a rota:

```bash
# quitanda: 10.20.0.0/16      relatórios: 10.30.0.0/16
PCX=$(aws ec2 create-vpc-peering-connection --vpc-id $VPC --peer-vpc-id $VPC2 \
  --query VpcPeeringConnection.VpcPeeringConnectionId --output text)

aws ec2 accept-vpc-peering-connection --vpc-peering-connection-id $PCX > /dev/null

aws ec2 describe-vpc-peering-connections --vpc-peering-connection-ids $PCX --output text \
  --query 'VpcPeeringConnections[0].[Status.Code,RequesterVpcInfo.CidrBlock,AccepterVpcInfo.CidrBlock]'
```

```text saída
active	10.20.0.0/16	10.30.0.0/16
```

Está `active`, e **nada passa ainda**. Cada rede precisa aprender onde a outra fica:

```bash
aws ec2 create-route --route-table-id $RT   --destination-cidr-block 10.30.0.0/16 --vpc-peering-connection-id $PCX
aws ec2 create-route --route-table-id $RT2 --destination-cidr-block 10.20.0.0/16 --vpc-peering-connection-id $PCX
```

```json
{
    "Return": true
}
{
    "Return": true
}
```

`$RT` é a tabela da quitanda, e `$RT2`, a dos relatórios. Falta o security group. Na mesma região dá para citar o **grupo** da outra rede, mesmo em outra conta (`210987654321/sg-…`). Entre regiões, só a faixa de endereços. As saídas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que confere os pedidos e não move tráfego.

```ramos
Está active e não conecta?
Só um lado tem rota -> A ida chega, a volta se perde. É o caso mais comum
Rota na tabela principal, e a sub-rede usa outra -> Escreva em todas as tabelas que importam
Security group por endereço público -> Troque pela faixa interna ou pelo grupo
Nome resolve para endereço público -> Ligue a resolução de DNS no peering, dos dois lados
```

## Não transitivo, na prática

Este programa pergunta quem alcança quem, seguindo a regra do peering:

```py alcance.py
portas = {("quitanda", "relatorios"), ("relatorios", "contabilidade")}
redes = ["quitanda", "relatorios", "contabilidade"]

def alcanca(a, b):
    return (a, b) in portas or (b, a) in portas

for i, a in enumerate(redes):
    for b in redes[i + 1:]:
        print(f"{a:<11} <-> {b:<14} {'sim' if alcanca(a, b) else 'não'}")

for n in (3, 5, 10, 20):
    print(f"{n:>2} redes, todas com todas: {n*(n-1)//2} ligações")
```

```bash
python3 alcance.py
```

```text saída
quitanda    <-> relatorios     sim
quitanda    <-> contabilidade  não
relatorios  <-> contabilidade  sim
 3 redes, todas com todas: 3 ligações
 5 redes, todas com todas: 10 ligações
10 redes, todas com todas: 45 ligações
20 redes, todas com todas: 190 ligações
```

Não adianta escrever na quitanda uma rota para a contabilidade apontando para o peering dos relatórios. O pacote é descartado na chegada, de propósito.

Pelo mesmo motivo, **não se empresta saída**: uma rede não usa o NAT, o Internet Gateway, a VPN nem o [gateway endpoint](/conceitos/gateway-endpoints-na-aws) da outra.

## Quando as faixas batem

Se as duas redes têm qualquer pedaço em comum, a AWS recusa: o pedido vai para `failed`. O emulador não faz essa conferência, então faça a sua antes de criar:

```bash
python3 -c 'from ipaddress import ip_network as r; print(r("10.0.0.0/16").overlaps(r("10.0.128.0/20")))'
```

```text saída
True
```

`True` quer dizer que não dá. Para esses casos, [PrivateLink](/conceitos/aws-privatelink) ou um NAT privado. Por isso [planejar os endereços](/conceitos/planejar-os-enderecos-na-aws) vem antes de criar a segunda VPC.

## Quanto custa

Não há preço por hora. O tráfego paga o mesmo de dentro da rede: zero na mesma zona, US$ 0,01 por GB **em cada sentido** entre zonas. Com 500 GB cruzando zonas por mês:

```text Conta do mês
500 GB, lado que envia   500 GB  US$      5,00
500 GB, lado que recebe  500 GB  US$      5,00
----------------------------------------------
Total do mês                     US$     10,00
```

Entre São Paulo e Virgínia, vale a tabela de tráfego entre regiões, US$ 0,138 por GB em 1º de janeiro de 2027.

## Limites

São 50 peerings por VPC, até 125 com pedido. O pedido sem resposta vence em 7 dias. Na mesma região, aceita pacotes de 9.001 bytes; entre regiões, 8.500. E entre regiões o tráfego já vai cifrado.

Com três redes, é a melhor escolha. Com dez, as rotas viram planilha. O ponto de troca está em [qual dos dois usar](/conceitos/vpc-peering-ou-transit-gateway).

> [!nao] Apagar exige arrumar depois
>
> Apagar o peering de um lado derruba nos dois. As rotas ficam, em estado `blackhole`. Remova-as, ou alguém vai perder uma tarde com elas.

> [!atencao] A porta abre a casa toda
>
> A rota vale para a faixa inteira da outra rede. Se só um serviço precisa passar, escreva rotas mais estreitas, feche nos security groups ou prefira o PrivateLink. Peering com empresa de fora raramente é boa ideia.
