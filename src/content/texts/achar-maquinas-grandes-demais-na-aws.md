> [!definicao]
>
> **Achar o tamanho certo** (*rightsizing*) é comparar o que você paga com o que usa. O **AWS Compute Optimizer** faz essa comparação sozinho, todo dia, e diz: esta está grande, esta está apertada, esta não faz nada.

> [!analogia] A panela grande demais
>
> A Jandira faz arroz para três na **panela da festa junina**. Gasta gás para esquentar tanto ferro. Mas ela não troca logo pela menor de todas: olha o **maior dia** do mês, quando vêm os sobrinhos. E confere também a **altura**: macarrão precisa de panela funda, mesmo sendo pouco. Existe panela certa para o seu dia cheio.

```animacao
panela-grande-demais-aws
```

## A média engana

Quatro máquinas, duas semanas de medidas. O programa aplica três regras: olhar o **pico** (o valor que só 0,5% das medidas passa), olhar a **memória** e deixar folga de 20%.

```py tamanho.py
import csv
from collections import defaultdict
# todas são m7g.large: 2 processadores e 8 GB, US$ 0,1301 por hora
OPCOES = [("t4g.small", 2, 2, .0268), ("t4g.medium", 2, 4, .0536), ("c7g.large", 2, 4, .1111), ("m7g.large", 2, 8, .1301)]
FOLGA = 1.2
cpu, mem = defaultdict(list), defaultdict(list)
for l in csv.DictReader(open("medidas.csv")):
    cpu[l["maquina"]].append(float(l["cpu"])); mem[l["maquina"]].append(float(l["memoria_gb"]))

pico = lambda v: sorted(v)[int(len(v) * .995)]
print(f"{'máquina':11}{'média':>6}{'pico':>6}{'memória':>9}   conclusão")
for m in cpu:
    c, g = pico(cpu[m]), pico(mem[m])
    if max(cpu[m]) < 5: fim = "parada: desligar"
    else:
        # a família T tem 20% de processador garantido: só serve se a média couber nisso
        serve = [o for o in OPCOES if o[2] >= g * FOLGA and 100 >= c * FOLGA and not (o[0][0] == "t" and sum(cpu[m]) / len(cpu[m]) > 20)]
        o = min(serve, key=lambda o: o[3]); fim = o[0] + ("" if o[0] != "m7g.large" else ", já está certa")
        if o[3] < .1301: fim += f", US$ {(.1301 - o[3]) * 730:.0f} a menos por mês"
    print(f"{m:11}{sum(cpu[m]) / len(cpu[m]):5.0f}%{c:5.0f}%{g:6.1f} GB   {fim}")
```

```text medidas fictícias de duas semanas
máquina     média  pico  memória   conclusão
site          11%   22%   2.2 GB   t4g.medium, US$ 56 a menos por mês
relatorios    32%   78%   3.2 GB   c7g.large, US$ 14 a menos por mês
cache          9%   14%   6.4 GB   m7g.large, já está certa
antiga         1%    2%   0.7 GB   parada: desligar
```

- **`site`**: folgada mesmo no pico. Pode descer.
- **`relatorios`**: a média faz pensar em meia máquina. O pico mostra que, à noite, ela usa quase tudo. Com metade do processador, o relatório levaria o dobro. Dá para economizar na **memória**, e pouco.
- **`cache`**: a CPU engana. A **memória** está cheia, e diminuir derrubaria o programa.
- **`antiga`**: ninguém usa. É a maior economia possível, e exige só coragem e uma cópia do disco.

## O Compute Optimizer

Ligue uma vez, no console, para a conta ou para a organização inteira. As sugestões aparecem em até um dia.

| Ele olha | E sugere |
|---|---|
| EC2 e Auto Scaling | outro tipo, com o risco de faltar |
| EBS | outro tipo de disco, ou menos IOPS |
| Lambda | outra memória |
| ECS no Fargate | outro par de CPU e memória |
| RDS e Aurora | outra classe e outro disco |
| DynamoDB, ElastiCache, MemoryDB, DocumentDB | tamanho e uso ocioso |

```bash
aws compute-optimizer get-ec2-instance-recommendations \
  --filters name=Finding,values=Overprovisioned \
  --query 'instanceRecommendations[].[instanceName, currentInstanceType, recommendationOptions[0].instanceType, recommendationOptions[0].performanceRisk]'
```

Três ajustes importam:

- **Memória**: o EC2 não conta quanto de memória o programa usa. Instale o [agente do CloudWatch](/conceitos/metricas-do-cloudwatch), ou a sugestão sai sem essa informação.
- **Janela**: 14 dias por padrão. Quem tem fechamento de mês precisa de mais: 32 dias sem custo, ou 93 com as métricas ampliadas, pagas.
- **Folga**: dá para escolher quanto de sobra ele deixa.

## Ocioso é outra categoria

O Compute Optimizer chama de **ociosa** a máquina com pico de CPU abaixo de 5% e menos de 5 MB de rede por dia, durante 14 dias. Também aponta disco solto, banco sem conexão e tabela sem leitura. O **Cost Optimization Hub** junta todas as sugestões, soma a economia e, desde novembro de 2026, permite **parar** a máquina ociosa ali mesmo.

## Trocar sem susto

**Um degrau de cada vez**

```fluxo
Anotar | tempo de resposta e erros de hoje
Cópia | uma foto do disco
Trocar uma | no grupo, uma máquina; sozinha, em horário calmo
Olhar uma semana | inclusive o dia mais cheio
Seguir ou voltar | voltar é trocar o tipo de novo
```

Trocar o tipo exige **parar** a máquina por alguns minutos. Em um [Auto Scaling group](/conceitos/instance-refresh-no-auto-scaling), a troca é gradual e ninguém nota.

Aproveite para subir de geração: a mais nova costuma entregar mais pelo mesmo preço. Com [Graviton](/conceitos/graviton), dá para juntar os dois ganhos, se o programa rodar em ARM.

> [!atencao] Cortou tudo na sexta
>
> O relatório prometia US$ 2.000 por mês, e alguém aplicou as quarenta sugestões de uma vez. No dia 5, fechamento do mês, três sistemas engasgaram, e ninguém sabia qual mudança desfazer. O que não apareceu em 14 dias pode acontecer no 30º. Pergunte ao dono: "qual é o seu **dia mais pesado**?".
