> [!definicao]
>
> **Sub-rede** é um pedaço da faixa de endereços da VPC, dentro de **uma** zona de disponibilidade. Ela é **pública** quando a sua tabela de rotas manda o tráfego da internet para um *Internet Gateway*. É **privada** quando não manda.

> [!analogia] O balcão e a câmara fria
>
> Na quitanda, o balcão dá para a calçada. O cliente chega, pede e paga ali. As frutas caras ficam na câmara fria, lá no fundo. Nenhum cliente entra na câmara fria, e não é porque há uma placa: é porque **não existe porta da calçada para ela**. Quem busca a fruta é o funcionário do balcão.

```animacao
balcao-e-camara-fria-aws
```

## O que decide é a rota

Não há, na AWS, um campo "pública: sim". Duas sub-redes idênticas mudam de natureza por causa de **uma linha** na [tabela de rotas](/conceitos/tabelas-de-rotas-na-aws):

| Tipo | Linha para `0.0.0.0/0` | Alguém de fora começa a conversa? | Ela começa conversa com fora? |
| --- | --- | --- | --- |
| **Pública** | Internet Gateway | Sim, se o recurso tiver endereço público | Sim |
| **Privada** | [NAT Gateway](/conceitos/nat-gateway-na-aws) | Não | Sim |
| **Isolada** | Nenhuma | Não | Não |

Para um servidor ser alcançado de fora, **três** coisas têm de existir ao mesmo tempo: a rota, um endereço público nele e um filtro que deixe passar. Falta uma, e não chega nada.

## Quem mora onde

```arvore
VPC-quitanda
├── públicas # balanceador e NAT, mais nada
├── aplicação # servidores, contêineres e funções
└── dados # banco, cache e busca
```

Muita gente põe o servidor na pública "porque ele precisa ser acessado". Não precisa. Quem precisa é o [balanceador](/conceitos/application-load-balancer-alb), que recebe o cliente e repassa pela rede interna:

**Um pedido de cesta**

```fluxo
Celular do cliente
Internet Gateway | o portão
Balanceador, na sub-rede pública | o único com endereço público
Programa, na sub-rede de aplicação | só tem endereço interno
Banco, na sub-rede de dados | só fala com o programa
```

## Uma por zona, e por camada

Como a sub-rede mora em uma zona só, um sistema que aguenta a queda de um prédio precisa de várias. O desenho comum são três camadas em três zonas: **nove sub-redes**. Veja duas nascendo no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```bash
aws ec2 create-subnet --vpc-id $VPC --availability-zone sa-east-1a --cidr-block 10.20.0.0/24 \
  --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=quitanda-publica-a}]' > /dev/null
aws ec2 create-subnet --vpc-id $VPC --availability-zone sa-east-1a --cidr-block 10.20.16.0/20 \
  --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=quitanda-app-a}]' > /dev/null

aws ec2 describe-subnets --filters Name=vpc-id,Values=$VPC --output table \
  --query 'Subnets[].{Nome:Tags[0].Value,Zona:AvailabilityZone,Faixa:CidrBlock,Livres:AvailableIpAddressCount}'
```

```text saída
-----------------------------------------------------------------
|                        DescribeSubnets                        |
+----------------+---------+----------------------+-------------+
|      Faixa     | Livres  |        Nome          |    Zona     |
+----------------+---------+----------------------+-------------+
|  10.20.0.0/24  |  251    |  quitanda-publica-a  |  sa-east-1a |
|  10.20.16.0/20 |  4091   |  quitanda-app-a      |  sa-east-1a |
+----------------+---------+----------------------+-------------+
```

Até aqui, as duas são iguais. O nome "publica" ainda é só uma promessa: falta [a rota](/conceitos/tabelas-de-rotas-na-aws).

A de aplicação é maior de propósito. É nela que moram os contêineres, que nascem às dezenas. Na pública, um balanceador precisa de **pelo menos 8 endereços livres** e de uma faixa /27 ou maior em cada zona.

## Os dois erros ao criar

**Faixa que pisa em outra.** As sub-redes não podem se sobrepor:

```bash
aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.20.20.0/24
```

```text saída
aws: [ERROR]: An error occurred (InvalidSubnet.Conflict) when calling the CreateSubnet operation: The CIDR '10.20.20.0/24' conflicts with another subnet
```

O `10.20.20.0` já está dentro do `10.20.16.0/20`, que vai até `10.20.31.255`.

**Faixa de fora da rede.** `10.21.0.0/24` não pertence a `10.20.0.0/16`, e a resposta é `InvalidSubnet.Range`.

## Endereço público automático

Sub-rede tem uma opção, `MapPublicIpOnLaunch`, que dá endereço público a todo servidor que nascer nela. Deixe **desligada**. Ela não torna a sub-rede pública (isso é a rota) e ainda custa: cada endereço IPv4 público sai por US$ 0,005 por hora, usado ou não.

Há também uma trava geral, o **VPC Block Public Access**. Ligada, ela corta qualquer entrada pela internet em toda a região, mesmo que alguém crie a rota errada:

```bash
aws ec2 modify-vpc-block-public-access-options --internet-gateway-block-mode block-ingress
```

O emulador não tem essa opção, então não há saída para mostrar. Numa conta que só guarda dados, é uma linha que vale por muitas reuniões.

## Privada ou isolada para o banco?

O RDS não precisa buscar nada na internet: a AWS cuida das atualizações dele por outro caminho. Deixe a camada de dados **sem** linha para `0.0.0.0/0`. Se um dia alguém conseguir rodar um comando ali dentro, não terá para onde mandar os dados.

> [!nao] O nome da zona
>
> `sa-east-1a` na sua conta pode ser outro prédio na conta do vizinho, porque em contas antigas a AWS embaralha as letras. Quando duas contas precisam combinar a mesma zona, usem o identificador fixo, como `sae1-az1`.

> [!atencao] Privada não quer dizer segura
>
> Ela só impede que a conversa **comece** do lado de fora. Um programa com defeito na sub-rede privada recebe o ataque pelo balanceador, como qualquer pedido. E, se houver NAT, consegue mandar dados para fora.
