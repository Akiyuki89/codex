> [!definicao]
>
> O **tipo de instância** define quanto de processador, memória, rede e disco a máquina tem. O nome segue uma regra. Em `m8g.large`, `m` é a **família**, `8` é a **geração**, `g` é o **processador** e `large` é o **tamanho**.

> [!analogia] A frota de entregas
>
> Para levar um envelope, moto. Para frutas, furgão. Para câmara fria, caminhão refrigerado. Um caminhão leva o envelope também, só que você paga o diesel. Escolher o veículo começa por olhar **a carga**, e não o catálogo.

```animacao
frota-de-entregas-aws
```

## Ler o nome

**m8g.large, da esquerda para a direita**

```fluxo
m | família: uso geral, com 4 GB de memória por vCPU
8 | geração: número maior é mais novo
g | processador Graviton, da própria AWS. "i" é Intel e "a" é AMD
large | tamanho: 2 vCPUs. O xlarge tem 4, o 2xlarge tem 8
```

Letras extras acrescentam uma coisa: `d` tem disco local rápido, `n` tem mais rede, `b` tem mais vazão de disco. `m7gd` é um `m7g` com disco local. `-flex` é uma versão mais barata que não garante o processador inteiro o tempo todo.

## As famílias que você vai usar

| Família | Memória por vCPU | Para quê |
| --- | --- | --- |
| **T** | Varia | Picos curtos: site pequeno, teste, ferramenta interna |
| **M** | 4 GB | Quase tudo: API, aplicação comum |
| **C** | 2 GB | Conta pesada: vídeo, compressão, muitos pedidos curtos |
| **R** | 8 GB | Memória: cache, banco, relatório grande |
| **I** | 8 GB, com disco local | Banco que lê muito disco |
| **G** e **P** | Com placa de vídeo | IA e imagem |

`vCPU` é uma fatia de processador. Nos Intel, duas vCPUs costumam ser as duas metades de um núcleo. Nos Graviton, cada vCPU é um núcleo inteiro. Por isso os números iguais não rendem igual.

## Perguntar à AWS

A própria API sabe as medidas de cada tipo:

```bash
aws ec2 describe-instance-types --instance-types c8g.large m8g.large r8g.large m8g.xlarge \
  --query 'sort_by(InstanceTypes,&MemoryInfo.SizeInMiB)[].{tipo:InstanceType,vcpu:VCpuInfo.DefaultVCpus,memoria_mib:MemoryInfo.SizeInMiB,rede:NetworkInfo.NetworkPerformance}' \
  --output table
```

```text saída
-------------------------------------------------------------
|                   DescribeInstanceTypes                   |
+--------------+----------------------+-------------+-------+
|  memoria_mib |        rede          |    tipo     | vcpu  |
+--------------+----------------------+-------------+-------+
|  4096        |  Up to 12.5 Gigabit  |  c8g.large  |  2    |
|  8192        |  Up to 12.5 Gigabit  |  m8g.large  |  2    |
|  16384       |  Up to 12.5 Gigabit  |  m8g.xlarge |  4    |
|  16384       |  Up to 12.5 Gigabit  |  r8g.large  |  2    |
+--------------+----------------------+-------------+-------+
```

A saída vem de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) que carrega a lista publicada pela AWS. Veja as três máquinas `large`: o mesmo processador com três memórias diferentes.

E o "Up to" na rede é importante: quer dizer **até**. Uma máquina pequena usa essa velocidade por alguns minutos e depois cai para uma linha de base bem menor.

## Tamanho dobra, preço dobra

Preços por hora de Linux em São Paulo, na lista oficial de 1º de janeiro de 2027:

| | medium | large | xlarge | 24xlarge |
| --- | --- | --- | --- | --- |
| `c8g` | 0,06109 | 0,12218 | 0,24436 | 5,86464 |
| `m8g` | 0,07153 | 0,14306 | 0,28612 | 6,86688 |
| `r8g` | 0,09374 | 0,18748 | 0,37496 | 8,99904 |

Dentro da família, o preço é proporcional. Duas `large` custam o mesmo que uma `xlarge`. Então a escolha entre **poucas grandes** e **muitas pequenas** não é de preço:

- Muitas pequenas: se uma cai, o sistema perde pouco. Cabe em mais de uma zona.
- Poucas grandes: menos sobra desperdiçada por sistema operacional, mais rede garantida.

Para um site, três médias em três zonas são melhores que uma grande.

## Escolher medindo

Comece por uma M pequena e deixe rodar uma semana com gente de verdade. Depois olhe dois gráficos: processador e memória. O EC2 não mede a **memória** sozinho. É preciso instalar o agente do [CloudWatch](/conceitos/metricas-do-cloudwatch).

```ramos
O que está no limite?
Processador alto e memória sobrando -> Troque M por C
Memória cheia e processador parado -> Troque M por R
Os dois baixos -> Desça um tamanho
Picos curtos, quase sempre parado -> Família T
Os dois altos -> Suba um tamanho, ou ponha mais uma máquina
```

O [Compute Optimizer](/conceitos/achar-maquinas-grandes-demais-na-aws) faz essa leitura por você depois de alguns dias de dados.

## Nem toda região tem tudo

Em janeiro de 2027, São Paulo já oferece as famílias da nona geração `m9g`, `c9g` e `t9g`, e ainda não a `r9g`. Confira antes de desenhar o sistema:

```bash
aws ec2 describe-instance-type-offerings --location-type availability-zone \
  --filters Name=instance-type,Values=m8g.large --query 'InstanceTypeOfferings[].Location' --output text
```

Esse comando diz também em quais **zonas** o tipo existe. Um tipo que falta em uma zona atrapalha o plano de espalhar máquinas pelas três.

> [!nao] Geração nova nem sempre é a mais barata
>
> Em São Paulo, `m7g.large` custa US$ 0,1301 por hora e `m9g.large`, US$ 0,15594. A nova faz mais trabalho por hora. Compare **custo por pedido atendido**, medido no seu programa.

> [!atencao] "Por garantia" custa todo mês
>
> Dobrar o tamanho para não pensar dobra a fatura para sempre. Trocar de tipo leva uma parada de minutos. Comece menor.
