> [!definicao]
>
> No [Fargate](/conceitos/containers-sem-servidor-aws-fargate), cada tarefa tem a própria máquina, e você não escolhe o modelo. No ECS com EC2 você escolhe tudo, e também atualiza, dimensiona e troca. As **Managed Instances** são o meio do caminho: as máquinas são EC2 na sua conta, do tipo que você pediu, e quem cuida delas é o **ECS**.

> [!analogia] O carro por assinatura
>
> Comprar um carro é cuidar de revisão, pneu e seguro. Andar de táxi não deixa escolher o modelo. Na **assinatura**, você diz "quero um com porta-malas grande", e ele vem com tudo em dia. De tempos em tempos a empresa **troca o carro**, mesmo que você goste dele. Então não deixe nada que não possa perder no porta-luvas.

```animacao
carro-por-assinatura-aws
```

## Os três jeitos de rodar no ECS

| | Fargate | Managed Instances | EC2 por sua conta |
| --- | --- | --- | --- |
| Escolher a máquina | Não | Sim, por regras | Sim |
| Placa de vídeo | Não | Sim | Sim |
| Várias tarefas na mesma máquina | Não | Sim | Sim |
| Quem corrige o sistema | AWS | AWS, com troca a partir de 14 dias | Você |
| Imagem de sistema própria | Não | Não. É o Bottlerocket | Sim |
| Entrar por SSH | Não | Não | Sim |
| Desconto de Spot e de reserva do EC2 | O próprio | Sim | Sim |
| Taxa de gestão | Embutida | Cerca de 12% | Nenhuma |

O **Bottlerocket** é um Linux da AWS feito só para contêineres, com o disco do sistema travado. Para olhar dentro, o caminho é o [ECS Exec](/conceitos/entrar-no-conteiner-com-ecs-exec).

## Como se pede

Um [capacity provider](/conceitos/capacity-providers-e-fargate-spot) descreve o que você aceita:

```json maquinas.json
{
  "name": "quitanda-maquinas",
  "cluster": "quitanda",
  "managedInstancesProvider": {
    "infrastructureRoleArn": "arn:aws:iam::123456789012:role/quitanda-infra",
    "instanceLaunchTemplate": {
      "ec2InstanceProfileArn": "arn:aws:iam::123456789012:instance-profile/ecsInstanceRole-quitanda",
      "capacityOptionType": "ON_DEMAND",
      "networkConfiguration": {
        "subnets": ["subnet-a1", "subnet-b1", "subnet-c1"],
        "securityGroups": ["sg-tarefas"]
      },
      "instanceRequirements": {
        "vCpuCount": { "min": 2, "max": 8 },
        "memoryMiB": { "min": 8192 },
        "cpuManufacturers": ["amazon-web-services"],
        "instanceGenerations": ["current"]
      }
    }
  }
}
```

```bash
aws ecs create-capacity-provider --cli-input-json file://maquinas.json
aws ecs put-cluster-capacity-providers --cluster quitanda \
  --capacity-providers quitanda-maquinas \
  --default-capacity-provider-strategy capacityProvider=quitanda-maquinas,weight=1
```

`amazon-web-services` como fabricante quer dizer processador Graviton. Sem o bloco de exigências, o ECS escolhe sozinho entre máquinas de uso geral. Quem já tem receitas do Fargate muda pouco: acrescenta `MANAGED_INSTANCES` em `requiresCompatibilities`.

O nome do perfil da máquina precisa começar com `ecsInstanceRole`, porque a política pronta do papel de infraestrutura só permite entregar papéis com esse começo. Com outro nome, a máquina não nasce. O emulador não cobre esta parte, e os comandos vêm da documentação.

## O que acontece com as máquinas

**A vida de uma máquina gerenciada**

```fluxo
Tarefa sem lugar | o ECS procura um tipo que sirva e liga
Encaixe | as próximas tarefas aproveitam o espaço que sobrou
Pouco uso | ele junta as tarefas e desliga máquinas vazias
14 dias | para de receber tarefas, e as de serviço migram
Troca | entra outra, com o sistema corrigido
```

Por causa do quarto passo, o programa precisa tratar o [SIGTERM](/conceitos/escalar-e-atualizar-um-servico-no-ecs), como no Spot. Um trabalho único de três semanas não cabe aqui.

## A conta que surpreende

É comum ler que isto é "Fargate mais barato". Com os preços de São Paulo de 1º de janeiro de 2027, compare uma máquina **lotada** com a mesma CPU e memória no Fargate ARM:

```py comparar.py
VCPU, GB = 0.0557, 0.00612                       # Fargate ARM, por hora
maquinas = {                                     # vCPU, GB, máquina, taxa
    "c8g.large":  (2, 4, 0.12218, 0.014664),
    "m8g.large":  (2, 8, 0.14306, 0.017172),
    "m8g.xlarge": (4, 16, 0.28612, 0.034332),
}
print("              gerenciada   Fargate")
for nome, (cpu, gb, preco, taxa) in maquinas.items():
    print(f"{nome:<12}{preco + taxa:>12.4f}{cpu * VCPU + gb * GB:>10.4f}")

preco, fargate = 0.14306 + 0.017172, 2 * VCPU + 8 * GB
print(f"\nm8g.large com 70% de ocupação: {preco / 0.7 / fargate:.2f} vezes o Fargate")
print(f"m8g.large com tarefas que pedem o dobro do que usam, duas por vaga: {preco / 2 / fargate:.2f} vez")
```

```text Dólares por hora
              gerenciada   Fargate
c8g.large         0.1368    0.1359
m8g.large         0.1602    0.1604
m8g.xlarge        0.3205    0.3207

m8g.large com 70% de ocupação: 1.43 vezes o Fargate
m8g.large com tarefas que pedem o dobro do que usam, duas por vaga: 0.50 vez
```

Empate com a máquina cheia, e **mais caro** com ela pela metade. A economia vem de outros lugares:

| De onde vem | Como |
| --- | --- |
| Dividir a CPU | Dez tarefas que quase não usam CPU cabem em 2 vCPUs, se não tiverem limite rígido |
| Reserva e *Savings Plans* do EC2 | Descontam a máquina. A taxa de gestão continua cheia |
| Spot do EC2 | `capacityOptionType: SPOT`, em outro provedor |
| Imagens que se repetem | A máquina já tem as camadas, e a tarefa liga mais rápido |

Some ainda o disco da máquina, de 80 GB por padrão:

```text O disco de cada máquina
Disco EBS gp3  80 GB  US$     12,16
-----------------------------------
Total do mês          US$     12,16
```

## Quando vale

```ramos
Por que sair do Fargate?
Preciso de placa de vídeo -> Managed Instances
Tarefas pequenas e ociosas, às dezenas -> Managed Instances, medindo a ocupação
Tenho reserva de EC2 comprada -> Managed Instances
Preciso da minha própria imagem de sistema -> EC2 por sua conta
Só quero pagar menos, com tarefas ocupadas -> Fique no Fargate com ARM, Spot e Savings Plans
```

## O que dá errado

| Sintoma | Causa |
| --- | --- |
| Tarefa em `PROVISIONING` e nenhuma máquina nasce | Papel de infraestrutura, ou regras que nenhum tipo atende |
| Nasce e a tarefa não entra | A sub-rede não alcança o ECS nem o ECR. Falta NAT ou os endpoints |
| Uma máquina quase vazia para cada tarefa | O tamanho pedido não encaixa. Ajuste CPU e memória das tarefas |
| Tarefas reiniciam a cada duas semanas | É a renovação. Está certo |

> [!nao] Isolamento
>
> Várias tarefas na mesma máquina dividem o núcleo do sistema, e a separação é menor que a do Fargate. Para rodar código de clientes que não se conhecem, fique no Fargate.

> [!atencao] Reserve espaço para a renovação
>
> A troca das máquinas precisa de máquinas a mais por alguns minutos. Confira a cota de vCPUs da conta, e configure a janela de manutenção para fora do horário de pico.
