> [!definicao]
>
> **Planejar os endereços** é decidir, antes de criar a primeira rede, qual faixa cada uma vai usar: por região, por ambiente e por conta. Parece burocracia, e é a única decisão de rede que **não dá para desfazer** sem reconstruir tudo.

> [!analogia] O loteamento
>
> Quem abre um loteamento desenha todas as ruas no papel, mesmo as que só vão existir daqui a dez anos. Se vender os lotes conforme aparecem compradores, um dia duas casas terão o número 45 da mesma rua, e a rua da escola não terá por onde passar. Papel é barato. Mudar casa de lugar, não.

```animacao
loteamento-no-papel-aws
```

## O que dá errado sem plano

**Como a quitanda se complicou**

```fluxo
Ano 1: a primeira VPC usa 10.0.0.0/16, copiada de um tutorial
Ano 2: o time de entregas cria a dele, com 10.0.0.0/16, do mesmo tutorial
Ano 3: o aplicativo precisa ler o banco das entregas
O peering é recusado | faixas iguais
Solução | recriar uma das redes, banco incluído, num fim de semana
```

Duas redes com faixas que se sobrepõem não podem ser ligadas por [peering](/conceitos/vpc-peering), e o [Transit Gateway](/conceitos/aws-transit-gateway) só dá conta com tradução de endereços. Um computador não sabe escolher entre dois `10.0.0.5`.

## O mapa da empresa

Use a faixa `10.0.0.0/8` e dê significado ao **segundo número**. Um plano que cabe numa tabela:

| Segundo número | Quem usa |
| --- | --- |
| 0 a 9 | Ninguém. É a faixa dos tutoriais e das empresas que você ainda vai ligar |
| 10 a 19 | Escritórios e galpões |
| 20 a 29 | São Paulo, produção |
| 30 a 39 | São Paulo, teste |
| 40 a 49 | Virgínia (segunda região) |
| 50 a 255 | Livres |

Ler um endereço num registro passa a contar uma história: `10.31.4.7` é São Paulo, teste, segunda rede. E uma regra de filtro "nada de teste fala com produção" vira uma linha.

## Dentro de cada rede

Este programa corta um /16 do jeito do [passo a passo](/conceitos/passo-a-passo-vpc-com-3-azs) e mostra quanto sobra:

```py plano.py
import ipaddress

vpc = ipaddress.ip_network("10.20.0.0/16")
mil = list(vpc.subnets(new_prefix=24))   # 256 pedaços de 256
quatro_mil = list(vpc.subnets(new_prefix=20))  # 16 pedaços de 4.096

usadas = []
for camada, pedacos in [("pública", mil[0:3]), ("dados", mil[8:11]), ("aplicação", quatro_mil[1:4])]:
    for zona, faixa in zip("abc", pedacos):
        usadas.append(faixa)
        print(f"{camada:<10} {zona}  {str(faixa):<16} {faixa.num_addresses - 5:>5} livres")

ocupado = sum(f.num_addresses for f in usadas)
print(f"\nocupado: {ocupado} de {vpc.num_addresses} ({ocupado / vpc.num_addresses:.0%})")
assert not any(a.overlaps(b) for a in usadas for b in usadas if a != b)
```

```bash
python3 plano.py
```

```text saída
pública    a  10.20.0.0/24       251 livres
pública    b  10.20.1.0/24       251 livres
pública    c  10.20.2.0/24       251 livres
dados      a  10.20.8.0/24       251 livres
dados      b  10.20.9.0/24       251 livres
dados      c  10.20.10.0/24      251 livres
aplicação  a  10.20.16.0/20     4091 livres
aplicação  b  10.20.32.0/20     4091 livres
aplicação  c  10.20.48.0/20     4091 livres

ocupado: 13824 de 65536 (21%)
```

Oitenta por cento vazio parece desperdício. É o lugar da próxima camada, de uma quarta zona e daquilo que ninguém previu. Endereço particular parado custa zero.

## Quem come endereços

| Recurso | Quantos ocupa |
| --- | --- |
| Servidor EC2 | 1 por interface de rede |
| Tarefa no Fargate | 1 |
| Pod no EKS | 1 cada, e o nó ainda reserva de antemão |
| Lambda dentro da rede | 1 por combinação de sub-rede e security group, dividido entre execuções |
| Application Load Balancer | Mais conforme o movimento. Pede 8 livres por zona |
| Interface endpoint | 1 por zona, para **cada** serviço |
| RDS | 1 por instância, mais 1 na hora da troca |

O Kubernetes é o campeão. Um cluster com 40 nós pode segurar mil endereços com a metade dos pods no ar. Há [modos de economizar](/conceitos/rede-de-pods-com-o-vpc-cni), e o mais simples é ter nascido com sub-redes /20.

## Acabou. E agora?

O erro na tela é `InsufficientFreeAddressesInSubnet`, ou um serviço que para de crescer sem motivo aparente. Veja quanto resta em cada uma:

```bash
aws ec2 describe-subnets --output table \
  --query 'sort_by(Subnets,&AvailableIpAddressCount)[].[AvailableIpAddressCount,CidrBlock,SubnetId]'
```

Sub-rede não cresce. As saídas, da melhor para a pior:

```ramos
A sub-rede encheu. O que há livre?
Espaço na faixa da VPC -> Crie sub-redes novas e acrescente-as ao serviço
A VPC inteira está cheia -> Junte uma segunda faixa com associate-vpc-cidr-block
Não há faixa livre na empresa -> Use 100.64.0.0/10 só para os pods
Pode usar IPv6 -> Sub-redes só IPv6 acabam com o problema
```

Na segunda opção, a AWS aceita até 5 faixas por VPC, ou 50 com pedido. Nem toda mistura é aceita: uma rede que começou em `10.` não recebe uma segunda faixa de `172.16` ou `192.168`.

## Com muitas contas, uma planilha não basta

O **IPAM** (*IP Address Manager*) é o serviço que guarda o mapa. Cada time pede "um /16 para produção em São Paulo", ele entrega o próximo livre e recusa repetição. O plano avançado cobra US$ 0,00027 por hora por endereço **ativo** em São Paulo (1º de janeiro de 2027). Mil endereços dão perto de US$ 197 por mês. Com cinco contas, um arquivo no Git com a tabela de cima resolve, e custa nada.

> [!nao] O escritório entra no mapa
>
> Anote a faixa da rede da loja, do galpão e da casa de quem usa VPN. A maior parte dos conflitos não é entre duas VPCs: é entre a VPC e o roteador que já estava lá.

> [!atencao] Não aperte para economizar
>
> Ninguém ganha nada escolhendo /27 onde cabe /20. O limite que dói é o outro: uma VPC tem no máximo 200 sub-redes por padrão, e cortar demais dá trabalho em cada tabela de rotas.
