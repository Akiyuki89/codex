> [!definicao]
>
> **IPv6** é a versão nova do endereço de internet, comprida o bastante para nunca acabar: `2600:1f1e:ab:cd00::5`. O **egress-only internet gateway** é o portão do IPv6 que só funciona de dentro para fora.

> [!analogia] A porta de emergência
>
> No fundo do mercado há uma porta com barra. Quem está dentro empurra e sai. Por fora não há maçaneta. Ninguém precisa ficar ali cobrando passagem nem anotando nomes. O rapaz dos recados, com o caderno dele, deixa de ser necessário.

```animacao
porta-de-emergencia-aws
```

## Por que mexer nisso

Endereços IPv4 acabaram. Por isso a AWS cobra por cada público, e por isso o [NAT](/conceitos/nat-gateway-na-aws) existe: para muitos dividirem um. Com IPv6, cada placa tem o seu, e a divisão perde o motivo.

| | IPv4 | IPv6 |
| --- | --- | --- |
| Endereço público | US$ 0,005 por hora | De graça |
| Sair de sub-rede privada | NAT: hora e GB | Egress-only: só a saída normal |
| Tamanho da sub-rede | Você escolhe | Sempre /64: 18 quintilhões |
| Faixas repetidas entre empresas | Comum | Não acontece |

## Ligando na VPC

Você não escolhe a faixa: a AWS entrega uma. No [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```bash
aws ec2 associate-vpc-cidr-block --vpc-id $VPC --amazon-provided-ipv6-cidr-block \
  --query 'Ipv6CidrBlockAssociation.{Faixa:Ipv6CidrBlock,Dono:Ipv6Pool}'
```

```json
{
    "Faixa": "2400:6500:afae:6200::/56",
    "Dono": "Amazon"
}
```

Um **/56** dá 256 sub-redes /64. O corte, com uma faixa de exemplo:

```py seis.py
import ipaddress

vpc = ipaddress.ip_network("2001:db8:1234:1a00::/56")
partes = list(vpc.subnets(new_prefix=64))
print(len(partes), "sub-redes")
for nome, i in [("publica-a", 0), ("publica-b", 1), ("app-a", 16), ("app-b", 17)]:
    print(f"{nome:<10} {partes[i]}")
print(f"{partes[0].num_addresses:,} endereços em cada".replace(",", "."))
```

```bash
python3 seis.py
```

```text saída
256 sub-redes
publica-a  2001:db8:1234:1a00::/64
publica-b  2001:db8:1234:1a01::/64
app-a      2001:db8:1234:1a10::/64
app-b      2001:db8:1234:1a11::/64
18.446.744.073.709.551.616 endereços em cada
```

## A porta que só abre por dentro

Na sub-rede pública, `::/0` (o "qualquer lugar" do IPv6) aponta para o mesmo [Internet Gateway](/conceitos/internet-gateway-na-aws). Na privada, aponta para o egress-only:

```bash
SAIDA=$(aws ec2 create-egress-only-internet-gateway --vpc-id $VPC \
  --query EgressOnlyInternetGateway.EgressOnlyInternetGatewayId --output text)

aws ec2 create-route --route-table-id $RT --destination-ipv6-cidr-block ::/0 \
  --egress-only-internet-gateway-id $SAIDA > /dev/null

aws ec2 describe-route-tables --route-table-ids $RT \
  --query 'RouteTables[0].Routes[].[DestinationCidrBlock||DestinationIpv6CidrBlock, GatewayId||EgressOnlyInternetGatewayId]' --output text
```

```text saída
10.20.0.0/16	local
2400:6500:afae:6200::/56	local
::/0	eigw-a2a49e38e1fbcac17
```

Ele lembra das conversas abertas por dentro e deixa as respostas voltarem. Não troca endereço: o site do outro lado vê o endereço **de verdade** do servidor.

## Os filtros são outros

Uma regra para `0.0.0.0/0` não vale para IPv6. Em todo [security group](/conceitos/security-groups-e-network-acls-na-aws) é preciso uma segunda, para `::/0`. Os dois esquecimentos têm sintomas opostos:

- Esqueceu a regra de IPv6 no balanceador: parte dos clientes, os de celular sobretudo, demora a abrir o site, e os outros juram que está tudo bem.
- Copiou uma regra aberta demais: em IPv6 não há NAT escondendo ninguém. Um servidor na sub-rede pública com a porta 22 aberta para `::/0` está na internet.

## E quando o outro lado só fala IPv4?

A API do banco, um repositório antigo. Um servidor só com IPv6 não conversa com eles direto. A ponte é o par **DNS64 e NAT64**:

**Do IPv6 ao site antigo**

```fluxo
O servidor pergunta o endereço de antigo.exemplo.com
O DNS64 vê que só existe IPv4 e inventa um IPv6 | 64:ff9b:: seguido do IPv4
A rota 64:ff9b::/96 aponta para o NAT Gateway
O NAT traduz e sai em IPv4
```

Você volta a pagar o NAT, só que por essa fatia do tráfego.

## Por onde começar

```ramos
Como está o seu sistema?
Rede nova -> Nasça com os dois (dual-stack). Não custa nada a mais
Conta de NAT alta, com destinos que têm IPv6 -> Ligue IPv6 nas sub-redes privadas e o egress-only
Faltam endereços para os pods -> Cluster EKS em IPv6
Parceiros que só liberam IPv4 -> Mantenha o IPv4 na saída para eles
Ninguém no time leu sobre IPv6 -> Comece pelo balanceador e pelo CloudFront, que traduzem por você
```

O último caso é o mais leve: a CloudFront e o balanceador *dual-stack* recebem em IPv6 e falam IPv4 com os seus servidores. Os clientes ganham, e a rede interna não muda.

> [!nao] IPv6 particular
>
> Também existe faixa de IPv6 que nunca vai à internet, distribuída pelo IPAM. Para a maioria, o egress-only e os filtros já bastam.

> [!atencao] Não existe privado por acaso
>
> Em IPv4, um servidor sem endereço público está escondido, mesmo com o filtro aberto. Em IPv6, todos têm endereço válido no mundo. A proteção passa a ser **só** a rota e o filtro. Revise os dois antes de ligar.
