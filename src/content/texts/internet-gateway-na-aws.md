> [!definicao]
>
> **Internet Gateway** (IGW) é a ligação entre a VPC e a internet. Ele faz duas coisas: serve de destino nas [tabelas de rotas](/conceitos/tabelas-de-rotas-na-aws) e troca o endereço público de cada servidor pelo interno, e vice-versa.

> [!analogia] O portão da rua
>
> O portão do mercado dá para a avenida. Ele não escolhe quem entra; isso é com os seguranças de cada loja. Mas sem portão não há freguês nem entrega. E na avenida ninguém conhece "box 17": quem está fora usa o endereço da rua, e é no portão que um vira o outro.

```animacao
portao-do-mercado-aws
```

## As quatro condições

Um servidor conversa com a internet quando as quatro valem **ao mesmo tempo**:

**Falta alguma?**

```fluxo
Existe um Internet Gateway **preso** à VPC
A tabela da sub-rede tem a linha 0.0.0.0/0 para ele
O servidor tem um endereço público
O security group (e a ACL) deixam passar
```

Quem esquece uma delas vê sempre a mesma coisa: demora e *timeout*. Veja as duas primeiras no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```bash
IGW=$(aws ec2 create-internet-gateway --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --vpc-id $VPC --internet-gateway-id $IGW
aws ec2 create-route --route-table-id $RT --destination-cidr-block 0.0.0.0/0 --gateway-id $IGW

aws ec2 describe-internet-gateways --internet-gateway-ids $IGW --query 'InternetGateways[0].Attachments'
```

```json
{
    "Return": true
}
[
    {
        "State": "available",
        "VpcId": "vpc-3f6d63492d7c80b29"
    }
]
```

## O servidor não sabe o próprio endereço público

Entre num servidor com endereço público e peça `ip addr`. Só aparece o `10.20.0.14`. O público não está em lugar nenhum da máquina: ele é uma linha num mapa que o Internet Gateway consulta.

| Sentido | Antes do portão | Depois do portão |
| --- | --- | --- |
| Saindo | de `10.20.0.14` | de `203.0.113.10` |
| Entrando | para `203.0.113.10` | para `10.20.0.14` |

É uma troca **um para um**: cada endereço público corresponde a um só interno. Isso explica dois erros comuns:

- Programa configurado para "escutar no IP público" não sobe, e reclama com `Cannot assign requested address`. Escute em `0.0.0.0`.
- Dois servidores da mesma rede que se chamam pelo endereço **público** pagam US$ 0,01 por GB em cada sentido e saem dos filtros por grupo. Use o nome ou o endereço interno.

## É ele ou o NAT?

| | Internet Gateway | [NAT Gateway](/conceitos/nat-gateway-na-aws) |
| --- | --- | --- |
| Quem começa a conversa | Os dois lados | Só o lado de dentro |
| O servidor precisa de endereço público | Sim | Não |
| Quantos servidores por endereço público | Um | Milhares |
| Mora em uma zona | Não, cobre a região | Sim, ou em várias no modo regional |
| Preço por hora | Zero | US$ 0,093 em São Paulo |

Eles trabalham juntos: o NAT também sai pelo Internet Gateway.

## Não é gargalo nem ponto único de falha

O nome sugere uma caixa no meio do caminho. Não há caixa. A troca de endereço acontece de forma distribuída, na borda da rede da AWS. Não tem tamanho para escolher, não enche e não cai com uma zona.

O que limita a banda é cada servidor: as máquinas menores têm poucos gigabits por segundo para a internet, e uma conexão sozinha não passa de 5 Gbps.

## Quanto custa

O portão é de graça. **Sair** por ele, não. Entrar é de graça. Para 1 TB no mês, com os 100 GB livres já descontados e um endereço público, em 1º de janeiro de 2027:

```text Conta do mês
Saída para a internet     900 GB  US$    135,00
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$    138,65
```

A mesma saída pela [CloudFront](/conceitos/amazon-cloudfront) custa menos e chega mais perto do cliente. Em São Paulo, US$ 0,11 por GB em vez de US$ 0,15, com 1 TB livre por mês.

## Desmontar

Primeiro solte, depois apague. Enquanto houver endereço público em uso na VPC, a AWS recusa com `DependencyViolation` e a frase `has some mapped public address(es)`. O culpado costuma ser um balanceador ou um NAT.

```ramos
Este servidor precisa de Internet Gateway?
Recebe clientes direto da internet -> Ponha um balanceador na frente e deixe-o na sub-rede privada
Só busca atualizações e chama APIs -> NAT, ou IPv6 com saída apenas
Só fala com serviços da AWS -> Endpoints, sem internet nenhuma
É um teste de uma tarde -> Sim, direto, e apague no fim
```

> [!nao] Roteamento de entrada
>
> Dá para associar uma tabela de rotas **ao próprio Internet Gateway** e mandar tudo que chega passar antes por um [firewall](/conceitos/aws-network-firewall). É uma configuração avançada, e é assim que empresas inspecionam o tráfego na porta.

> [!atencao] O portão revela o resto
>
> Com ele no lugar e a linha na tabela **principal** da VPC, toda sub-rede sem tabela própria vira pública. Escreva a linha só numa tabela separada, a das públicas.
