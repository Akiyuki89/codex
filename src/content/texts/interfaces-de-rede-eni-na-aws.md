> [!definicao]
>
> **ENI** (*Elastic Network Interface*) é uma **placa de rede virtual**. Endereço interno, endereço público, filtros de entrada: nada disso pertence ao servidor. Pertence à placa que está encaixada nele.

> [!analogia] O crachá do entregador
>
> Na quitanda, a portaria não conhece rostos. Ela lê o crachá: nome, setor e portas que ele abre. Se o entregador adoece e outro assume a rota, ele **recebe o mesmo crachá**. Para a portaria, nada mudou.

```animacao
cracha-do-entregador-aws
```

## O que vai na placa

| Campo | Detalhe |
| --- | --- |
| Endereço IPv4 principal | Não muda enquanto a placa existir |
| Endereços secundários | Opcionais. É deles que o [EKS](/conceitos/rede-de-pods-com-o-vpc-cni) dá um a cada pod |
| IPv6 | Opcional |
| [Elastic IP](/conceitos/elastic-ip-na-aws) | Um por endereço interno |
| Security groups | De 1 a 5 (até 16 com pedido) |
| MAC | O número de fábrica da placa. Há licença de programa presa a ele |
| Sub-rede | Fixa. A placa nunca troca de zona |

## Uma placa que sobrevive ao servidor

Todo servidor nasce com a placa principal, que morre com ele. Uma placa **extra** tem vida própria. Vamos criar uma com endereço escolhido, no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```bash
ENI=$(aws ec2 create-network-interface --subnet-id $SUB --groups $SG \
  --private-ip-address 10.20.16.50 --description "etiquetas" \
  --query NetworkInterface.NetworkInterfaceId --output text)

aws ec2 describe-network-interfaces --network-interface-ids $ENI \
  --query 'NetworkInterfaces[0].{Ip:PrivateIpAddress,Estado:Status,Zona:AvailabilityZone,Filtros:Groups[].GroupName,Confere:SourceDestCheck}'
```

```json
{
    "Ip": "10.20.16.50",
    "Estado": "available",
    "Zona": "sa-east-1a",
    "Filtros": [
        "impressora"
    ],
    "Confere": true
}
```

`available` quer dizer solta. Encaixe num servidor com `attach-network-interface`, e ela passa a `in-use`. Se o servidor quebrar, encaixe em outro **da mesma zona**: quem falava com `10.20.16.50` continua falando.

## As placas que você não criou

Abra a lista de interfaces de uma conta com uso e você verá dezenas que ninguém do time fez. São dos serviços da AWS, que põem um pé na sua rede:

| Quem criou | Como reconhecer na descrição |
| --- | --- |
| Balanceador | `ELB app/…` ou `ELB net/…` |
| NAT Gateway | `Interface for NAT Gateway nat-…` |
| Lambda na rede | `AWS Lambda VPC ENI-…` |
| Endpoint | `VPC Endpoint Interface vpce-…` |
| RDS | `RDSNetworkInterface` |

Você não consegue editar nem apagar essas. Elas somem quando o **dono** some. É por isso que um security group ou uma VPC "não deixa apagar": há uma placa presa nele. Procure por ela:

```bash
aws ec2 describe-network-interfaces --filters Name=group-id,Values=$SG \
  --query 'NetworkInterfaces[].[NetworkInterfaceId,Status,Description]' --output text
```

```text saída
eni-d7fe4170512476c74	available	etiquetas
```

Uma Lambda apagada pode demorar cerca de 20 minutos, às vezes mais, para devolver a dela. Espere antes de concluir que há algo quebrado.

## Quantas cabem

Depende do tamanho do servidor, e é a conta que limita quantos pods cabem num nó:

```bash
aws ec2 describe-instance-types --instance-types t4g.micro t4g.medium m7g.large --output table \
  --query 'sort_by(InstanceTypes,&NetworkInfo.Ipv4AddressesPerInterface)[].{Tipo:InstanceType,Placas:NetworkInfo.MaximumNetworkInterfaces,EnderecosPorPlaca:NetworkInfo.Ipv4AddressesPerInterface}'
```

```text saída
-----------------------------------------------
|            DescribeInstanceTypes            |
+--------------------+---------+--------------+
|  EnderecosPorPlaca | Placas  |    Tipo      |
+--------------------+---------+--------------+
|  2                 |  2      |  t4g.micro   |
|  6                 |  3      |  t4g.medium  |
|  10                |  3      |  m7g.large   |
+--------------------+---------+--------------+
```

Duas placas **não** somam velocidade. O limite de banda é do servidor.

## A conferência de origem e destino

Cada placa joga fora pacotes que não são dela: a origem ou o destino precisa ser o seu endereço. Faz sentido para um servidor comum. Mas um servidor que **repassa** tráfego dos outros (um NAT caseiro, um firewall, um roteador de VPN) só funciona com isso desligado:

```bash
aws ec2 modify-network-interface-attribute --network-interface-id $ENI --no-source-dest-check
```

Montou um NAT próprio, a rota está certa e nada sai? É isto, quase sempre.

## Conexões que ela lembra

Para saber quais respostas deixar passar, a placa guarda uma lista das conversas abertas. Essa lista tem tamanho limitado, conforme o servidor. Conexões abandonadas ocupam lugar: o prazo padrão para esquecer uma conversa parada é de **5 dias** nas gerações antigas e de **350 segundos** nas que usam o Nitro de sexta geração em diante. Quando a lista enche, conexões novas são descartadas sem aviso, e quem conta é a medida `conntrack_allowance_exceeded` do driver de rede.

## Quando usar uma placa extra

```ramos
Por que você quer uma segunda placa?
O programa tem licença presa ao MAC -> Sim, é o caso clássico
Um endereço fixo que passa de um servidor a outro -> Serve, mas um balanceador faz melhor
Separar a rede de administração -> Sim, com outra sub-rede da mesma zona
Mais velocidade -> Não adianta
```

> [!nao] Preço
>
> Placa não custa nada. O que pode custar é o endereço público preso nela.

> [!atencao] Placa esquecida segura a limpeza
>
> Script que cria placas precisa apagar as soltas. `describe-network-interfaces` com o filtro `status=available` mostra todas. Elas não cobram, mas ocupam endereços e travam a remoção da sub-rede.
