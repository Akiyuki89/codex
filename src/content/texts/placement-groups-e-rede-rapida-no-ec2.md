> [!definicao]
>
> Um **placement group** é um pedido à AWS sobre **onde** pôr as suas instâncias em relação umas às outras. Há três pedidos possíveis: **bem juntas**, **bem separadas** ou **em grupos separados**. Sem pedido nenhum, ela espalha do jeito que achar melhor.

> [!analogia] Os ovos e o caminhão
>
> Para carregar rápido, os ajudantes ficam **lado a lado** e passam as caixas de mão em mão. Para não perder tudo em um buraco da estrada, as caixas de ovos vão em **caminhões diferentes**. São objetivos opostos: o que é bom para a velocidade é ruim para o azar.

```animacao
ovos-e-caminhao-aws
```

## O que é um rack

Dentro do [data center](/conceitos/dentro-de-um-datacenter-da-aws), os servidores ficam em armários chamados **racks**. Cada um tem a sua energia e o seu equipamento de rede. Se o rack perde energia, caem juntos os servidores dele. Duas instâncias suas podem estar no mesmo rack sem que você saiba.

## Os três pedidos

| | Cluster | Spread | Partition |
| --- | --- | --- | --- |
| Ideia | Todas perto | Cada uma em um rack | Blocos em racks separados |
| Ganho | Velocidade | Uma falha atinge uma máquina | Uma falha atinge um bloco |
| Zonas | Uma só | Várias | Várias |
| Limite | Espaço disponível | **7 por zona** | **7 blocos por zona** |
| Para quem | Simulação, treino de IA | Três nós de um banco | Cassandra, HDFS, Kafka |

No **cluster**, um único fluxo de dados entre duas máquinas chega a 10 Gbps. Fora dele, o teto é de 5 Gbps por fluxo, mesmo que a placa anuncie muito mais. Vários fluxos em paralelo somam.

## Como se pede

```bash
aws ec2 create-placement-group --group-name quitanda-banco --strategy spread

aws ec2 run-instances --count 3 --instance-type r8g.large \
  --image-id ami-0123456789abcdef0 \
  --placement GroupName=quitanda-banco
```

Estes comandos são para a sua conta. O emulador desta trilha não conhece racks, então não há o que provar com ele.

Em Terraform, o grupo e as máquinas ficam assim:

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "ami" { type = string }
variable "subredes" { type = list(string) }

resource "aws_placement_group" "banco" {
  name     = "quitanda-banco"
  strategy = "spread"
}

resource "aws_instance" "no" {
  count           = 3
  ami             = var.ami
  instance_type   = "r8g.large"
  subnet_id       = var.subredes[count.index]
  placement_group = aws_placement_group.banco.name
  tags            = { Name = "quitanda-banco-${count.index}" }
}
```

```text terraform validate
Success! The configuration is valid.
```

## Quando a rede é o gargalo

Antes do placement group, olhe o que costuma limitar:

1. **O tamanho da máquina.** "Up to 12.5 Gigabit" é pico. A linha de base de uma `large` é uma fração disso.
2. **Um fluxo só.** Copiar um arquivo por uma conexão esbarra nos 5 Gbps. Abra várias.
3. **A zona.** Máquinas em zonas diferentes conversam com cerca de um milissegundo a mais, e cada GB [custa nos dois sentidos](/conceitos/custos-escondidos-nat-trafego-e-logs-na-aws).

Passando disso, existem as famílias com `n` no nome, com mais rede, e a **EFA** (*Elastic Fabric Adapter*). A EFA é uma placa que deixa o programa falar com a rede **sem passar pelo sistema operacional**. Serve para centenas de máquinas treinando um modelo ou simulando o tempo, com bibliotecas próprias (MPI, NCCL). Não cobra a mais, e um site comum não ganha nada com ela.

```ramos
Preciso de um placement group?
Site ou API atrás de balanceador -> Não. Espalhe por zonas
Três nós de banco que eu mesmo cuido -> Spread, um por zona
Banco distribuído com dezenas de nós -> Partition
Treino ou simulação com troca constante -> Cluster, com EFA se o tipo aceitar
```

## O erro comum

```text Ao ampliar um cluster que já está no ar
An error occurred (InsufficientInstanceCapacity) when calling the RunInstances operation:
We currently do not have sufficient capacity in the Availability Zone you requested.
```

O cluster vive em um pedaço pequeno do prédio, e o pedaço lotou. O que reduz a chance: pedir **todas as máquinas de uma vez**, do **mesmo tipo**. O que costuma resolver depois: parar todas e ligar de novo, para a AWS procurar outro canto onde caibam juntas.

No spread, a oitava máquina na mesma zona é recusada sempre. O limite é esse, e não falta de espaço.

> [!nao] Spread não substitui zonas
>
> Racks diferentes no mesmo prédio ainda dividem o prédio. Primeiro espalhe por [zonas](/conceitos/zonas-de-disponibilidade-na-aws). O spread cuida do que sobrou dentro de cada uma.

> [!atencao] Cluster concentra o risco
>
> Tudo perto cai junto. Use para trabalho que pode recomeçar, com o resultado salvo fora dali, e não para o sistema que atende clientes.
