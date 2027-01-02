> [!definicao]
>
> O **Fargate** é um jeito de rodar contêineres no [ECS](/conceitos/cluster-task-definition-e-service-no-ecs) e no EKS **sem ter máquinas**. Você pede "meia vCPU e 1 GB" por tarefa. A AWS arruma um lugar, liga, atualiza o sistema por baixo e cobra pelo tempo que a tarefa viveu.

> [!analogia] A cozinha por hora
>
> Para fazer mil marmitas no sábado, a Jandira podia montar uma cozinha: fogão, exaustor, faxina, conserto. Ela aluga **por hora** uma cozinha pronta, do tamanho que precisa. Paga mais caro por hora do que custaria a sua. Mas não paga a **segunda-feira**, quando ninguém cozinha, nem troca botijão.

```animacao
cozinha-por-hora-aws
```

## O que some da sua lista

Com máquinas suas, alguém escolhe o tamanho, aplica correções, encaixa as tarefas, percebe a máquina que ficou pela metade e a desliga. No Fargate nada disso existe. Cada tarefa ganha uma [máquina virtual própria](/conceitos/firecracker-a-microvm-da-lambda), isolada das outras.

O preço dessa folga: você não entra na máquina, não usa placa de vídeo e não roda contêiner privilegiado.

## Os tamanhos permitidos

| vCPU | Memória |
| --- | --- |
| 0,25 | 0,5, 1 ou 2 GB |
| 0,5 | 1 a 4 GB |
| 1 | 2 a 8 GB |
| 2 | 4 a 16 GB |
| 4 | 8 a 30 GB |
| 8 | 16 a 60 GB, de 4 em 4 |
| 16 | 32 a 120 GB, de 8 em 8 |
| 32 | 60, 120 ou 244 GB |

Fora desses pares, a AWS recusa a receita:

```text Ao pedir 0,25 vCPU com 4 GB
An error occurred (ClientException) when calling the RegisterTaskDefinition operation:
No Fargate configuration exists for given values: 256 CPU, 4096 memory.
```

O disco é temporário, com 20 GB incluídos e até 200 GB pagando o excedente. Tudo nele some com a tarefa. Para guardar, use o S3 ou o [EFS](/conceitos/efs-um-disco-para-varios-servidores).

## Quanto custa

Três tarefas de 0,5 vCPU e 1 GB, o mês todo, em x86 e em ARM:

```text x86
Fargate, CPU (x86)      1.095 vCPU-hora  US$     76,21
Fargate, memória (x86)    2.190 GB-hora  US$     16,64
------------------------------------------------------
Total do mês                             US$     92,86
```

```text ARM (Graviton)
Fargate, CPU (ARM)      1.095 vCPU-hora  US$     60,99
Fargate, memória (ARM)    2.190 GB-hora  US$     13,40
------------------------------------------------------
Total do mês                             US$     74,39
```

A mesma tarefa, 20% mais barata, trocando a [arquitetura da imagem](/conceitos/graviton). Preços de São Paulo em 1º de janeiro de 2027. Cada tarefa com IP público soma US$ 3,65 por mês, e o balanceador vem à parte.

## Quando a máquina própria ganha

A conta muda com a **ocupação**. Uma `m7g.large` tem 2 vCPUs e 8 GB. No Fargate, o mesmo tamanho o mês inteiro:

```text 2 vCPUs e 8 GB no Fargate
Fargate, CPU (ARM)      1.460 vCPU-hora  US$     81,32
Fargate, memória (ARM)    5.840 GB-hora  US$     35,74
------------------------------------------------------
Total do mês                             US$    117,06
```

```text Uma m7g.large com 30 GB de disco
EC2 m7g.large  730 horas  US$     94,97
Disco EBS gp3      30 GB  US$      4,56
---------------------------------------
Total do mês              US$     99,53
```

Cheia, a máquina sai por menos. Só que máquina cheia é raro. Este cálculo mostra a ocupação em que as duas empatam:

```py empate.py
fargate = 2 * 0.0557 + 8 * 0.00612          # por hora, usando tudo
maquina = 0.1301 + 30 * 0.152 / 730         # por hora, usada ou não

print(f"empatam com {maquina / fargate:.0%} da máquina ocupada")
for uso in (0.3, 0.5, 0.7, 0.9):
    print(f"ocupação {uso:.0%}: cada vCPU útil custa", f"US$ {maquina / (2 * uso):.4f} na máquina e US$ {fargate / 2:.4f} no Fargate")
```

O resultado:

```text saída
empatam com 85% da máquina ocupada
ocupação 30%: cada vCPU útil custa US$ 0.2272 na máquina e US$ 0.0802 no Fargate
ocupação 50%: cada vCPU útil custa US$ 0.1363 na máquina e US$ 0.0802 no Fargate
ocupação 70%: cada vCPU útil custa US$ 0.0974 na máquina e US$ 0.0802 no Fargate
ocupação 90%: cada vCPU útil custa US$ 0.0757 na máquina e US$ 0.0802 no Fargate
```

Abaixo daí, o Fargate é mais barato **mesmo custando mais por hora**. E a conta ainda deixa de fora o tempo de quem cuida das máquinas. O meio-termo são as [Managed Instances](/conceitos/ecs-managed-instances).

## Por dentro

**O que acontece em 20 a 60 segundos**

```fluxo
Pedido | o serviço quer mais uma tarefa
Lugar | a AWS reserva uma máquina virtual do tamanho pedido
Rede | uma placa com IP privado entra na sua sub-rede
Imagem | as camadas são baixadas, sem cache da vez anterior
Início | o seu programa liga
Saúde | o balanceador confere e começa a mandar gente
```

A linha da imagem é a que você controla. Uma imagem de 1,5 GB pode custar meio minuto a cada tarefa nova, porque a máquina é sempre outra e não guardou nada. Duas saídas: [encolher a imagem](/conceitos/imagem-pequena-segura-e-para-arm-na-aws), ou usar o **SOCI**, um índice que deixa o programa ligar enquanto o resto ainda baixa.

## Escolher o tamanho

```ramos
O que os gráficos mostram?
Processador e memória abaixo de 30% -> Metade do tamanho
Memória encosta no limite, e a tarefa morre com 137 -> Mais memória
Processador em 100%, memória sobrando -> Mais tarefas pequenas, e não uma grande
Uma tarefa só, o mês inteiro -> Pelo menos duas, em zonas diferentes
```

Tarefas pequenas em maior número reagem melhor à escala e a falhas. O limite de baixo é o que o seu programa gasta só para existir: um Java que usa 400 MB parado não cabe em 0,5 GB.

## Quando não usar

- **Placa de vídeo, ou acesso ao sistema da máquina.** Vá de Managed Instances ou EC2.
- **Trabalho de segundos, poucas vezes por dia.** A [Lambda](/conceitos/batch-lambda-ou-ecs) custa menos e liga mais rápido.
- **Dezenas de tarefas sempre cheias.** Faça a conta do empate.

Trabalho que aceita ser interrompido paga bem menos no [Fargate Spot](/conceitos/capacity-providers-e-fargate-spot). E uso previsível tem desconto com [Savings Plans](/conceitos/savings-plans-e-instancias-reservadas-na-aws).

> [!nao] A AWS também troca o piso
>
> De tempos em tempos, tarefas antigas são substituídas para receber correção do sistema. Em um serviço, isso é automático e sem queda, se houver mais de uma cópia. Tarefa avulsa de muitos dias pode ser encerrada, com aviso.

> [!atencao] Sem servidor, e com limites
>
> A cota de vCPUs do Fargate em conta nova é baixa. Peça o [aumento](/conceitos/pedir-aumento-de-limite-na-aws) antes da campanha, e não durante.
