> [!definicao]
>
> **VPC** (*Virtual Private Cloud*, nuvem particular virtual) é a sua rede dentro da AWS. Ela mora em **uma região**, tem uma faixa de endereços escolhida por você e é isolada de todas as outras, inclusive das suas.

> [!analogia] O condomínio fechado
>
> O muro do condomínio separa as casas de dentro da cidade. Os números das casas são decididos lá dentro: existe casa 5 neste condomínio e casa 5 no vizinho, e o carteiro não confunde, porque cada muro é um mundo. Um condomínio novo nasce **sem portão**. Quem quiser receber visitas precisa mandar abrir um.

```animacao
condominio-sem-portao-aws
```

## Criando uma

São dois dados: a [faixa de endereços](/conceitos/enderecos-ip-e-cidr-na-aws) e um nome, que na AWS é uma etiqueta chamada `Name`. Os códigos abaixo vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack); os seus serão outros.

```bash
VPC=$(aws ec2 create-vpc --cidr-block 10.20.0.0/16 \
  --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=quitanda}]' \
  --query Vpc.VpcId --output text)

aws ec2 describe-vpcs --vpc-ids $VPC --query 'Vpcs[0].{Id:VpcId,Faixa:CidrBlock,Estado:State,Padrao:IsDefault}'
```

```json
{
    "Id": "vpc-0711f408edf159906",
    "Faixa": "10.20.0.0/16",
    "Estado": "available",
    "Padrao": false
}
```

## O que vem junto

Você pediu uma rede e ganhou três acompanhantes:

```bash
aws ec2 describe-route-tables   --filters Name=vpc-id,Values=$VPC --query 'RouteTables[].Routes[].[DestinationCidrBlock,GatewayId]' --output text
aws ec2 describe-security-groups --filters Name=vpc-id,Values=$VPC --query 'SecurityGroups[].[GroupName,Description]' --output text
aws ec2 describe-network-acls    --filters Name=vpc-id,Values=$VPC --query 'NetworkAcls[].IsDefault' --output text
```

```text saída
10.20.0.0/16	local
default	default VPC security group
True
```

| Acompanhante | O que faz | O que fazer com ele |
| --- | --- | --- |
| **Tabela de rotas principal** | Só sabe um caminho: dentro da própria rede (`local`) | Deixe assim e crie outras. Sub-rede esquecida cai nela, e é bom que ela não leve à rua |
| **Security group `default`** | Deixa quem está nele falar com quem está nele | Não use. Crie um por função |
| **Network ACL padrão** | Deixa tudo passar | Pode ficar como está |

Repare no que **não** veio: nenhum portão para a internet. Uma VPC nova é uma sala sem porta.

## Região, zona e sub-rede

A VPC cobre a região inteira. Quem tem endereço físico é a [sub-rede](/conceitos/sub-redes-publicas-e-privadas-na-aws): cada uma fica em **uma** [zona de disponibilidade](/conceitos/zonas-de-disponibilidade-na-aws), que é um grupo de prédios com energia e rede próprias.

```arvore
sa-east-1 # a região de São Paulo
└── VPC-quitanda # 10.20.0.0/16
    ├── sub-rede-1 # 10.20.0.0/24, na zona sa-east-1a
    ├── sub-rede-2 # 10.20.1.0/24, na zona sa-east-1b
    └── sub-rede-3 # 10.20.2.0/24, na zona sa-east-1c
```

Um pacote entre a zona A e a zona B fica dentro da VPC, mas atravessa a cidade, e a AWS cobra por isso: US$ 0,01 por GB em cada sentido.

## Duas chaves que se esquecem desligadas

O servidor de nomes interno vem ligado. Os **nomes** das máquinas, não. Sem eles, o [endpoint privado](/conceitos/interface-endpoints-na-aws) e a [zona privada](/conceitos/dns-privado-e-resolver-na-aws) não funcionam, e a mensagem de erro não diz por quê. Ligue já:

```bash
aws ec2 modify-vpc-attribute --vpc-id $VPC --enable-dns-hostnames
aws ec2 describe-vpc-attribute --vpc-id $VPC --attribute enableDnsHostnames --query EnableDnsHostnames
```

```json
{
    "Value": true
}
```

## Uma VPC ou várias?

```ramos
O que separa estes dois sistemas?
Nada, são partes do mesmo produto -> Uma VPC, com sub-redes e filtros diferentes
Teste e produção -> VPCs diferentes, de preferência em contas diferentes
Times ou empresas diferentes -> Contas diferentes, cada uma com a sua
Muitos times na mesma conta de rede -> Uma VPC compartilhada pelo RAM
```

O limite padrão é de **5 VPCs por região**, e a AWS aumenta para centenas se você pedir. Separar por [conta](/conceitos/varias-contas-por-que-separar-na-aws) protege mais que separar por VPC, porque a permissão também muda.

## Apagar dá erro, e o erro é bom

```bash
aws ec2 delete-vpc --vpc-id $VPC
```

```text saída
aws: [ERROR]: An error occurred (DependencyViolation) when calling the DeleteVpc operation: The vpc 'vpc-0711f408edf159906' has dependencies and cannot be deleted.
```

`DependencyViolation` quer dizer "ainda há coisa aqui dentro". Aqui é uma sub-rede. Na vida real, quase sempre é uma **interface de rede** deixada por um balanceador, uma função ou um endpoint. Para achar a culpada, liste as interfaces da VPC e leia a coluna `Description`:

```bash
aws ec2 describe-network-interfaces --filters Name=vpc-id,Values=$VPC \
  --query 'NetworkInterfaces[].[NetworkInterfaceId,InterfaceType,Description]' --output table
```

## A VPC padrão

Cada região já traz uma, com a faixa `172.31.0.0/16`. Nela, toda sub-rede tem caminho para a internet e todo servidor ganha endereço público. Serve para o primeiro teste. Não serve para guardar dados de clientes.

Se você a apagar por engano, `aws ec2 create-default-vpc` faz outra.

> [!nao] VPC é de graça
>
> Nem a rede, nem as sub-redes, nem as rotas, nem os filtros cobram. Só o [controle de criptografia](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-encryption-controls.html), que obriga todo tráfego interno a ir cifrado e é opcional, tem preço por hora desde março de 2026.

> [!atencao] A faixa não muda
>
> Duas VPCs com a mesma faixa **nunca** poderão ser ligadas uma à outra de forma direta. Quase todo tutorial usa `10.0.0.0/16`, e por isso duas redes criadas com pressa quase sempre colidem. Antes de criar a segunda, leia [como planejar os endereços](/conceitos/planejar-os-enderecos-na-aws).
