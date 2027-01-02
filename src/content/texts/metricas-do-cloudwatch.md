> [!definicao]
>
> O **Amazon CloudWatch** é o lugar da AWS onde ficam os sinais do sistema: números, registros, alarmes e painéis. Uma **métrica** é o mais básico deles: um número medido de tempos em tempos, como "uso de CPU às 10h01: 43%". Uma fileira desses números vira um gráfico, e o gráfico mostra se algo está mudando.

> [!analogia] O painel do caminhão
>
> O motorista da Jandira não abre o motor para saber se ele está quente. Ele olha o **ponteiro**. Cada ponteiro mostra uma coisa só: velocidade, combustível, temperatura. Nenhum deles conserta nada, e nenhum diz o **motivo** da temperatura subir. Mas é o ponteiro que avisa que chegou a hora de parar e abrir o capô.

```animacao
painel-do-caminhao-aws
```

## As três partes do nome

**Como o CloudWatch identifica uma métrica**

```fluxo
Namespace | a gaveta: AWS/Lambda, AWS/RDS, Quitanda
Nome | o que se mede: Errors, CPUUtilization, Latencia
Dimensões | de quem: FunctionName=pagar, Rota=/cestas
```

O que é da AWS começa com `AWS/`. O que é seu leva um nome seu. As **dimensões** são etiquetas que dizem de qual recurso é aquele número.

## Mandar e ler uma métrica sua

Cem pedidos chegaram em um minuto. Dá para mandar todos em uma chamada só, com os valores e quantas vezes cada um apareceu:

```json latencia.json
[{
  "MetricName": "Latencia",
  "Unit": "Milliseconds",
  "Dimensions": [{ "Name": "Rota", "Value": "/pagar" }],
  "Values": [120, 130, 900],
  "Counts": [50, 45, 5]
}]
```

```bash medir.sh
aws cloudwatch put-metric-data --namespace Quitanda --metric-data file://latencia.json
aws cloudwatch get-metric-statistics --namespace Quitanda --metric-name Latencia \
  --dimensions Name=Rota,Value=/pagar --statistics Average Maximum SampleCount \
  --start-time $(date -u -d '-1 hour' +%FT%TZ) --end-time $(date -u -d '+5 min' +%FT%TZ) \
  --period 300 --query 'Datapoints[0].{media:Average,pior:Maximum,pedidos:SampleCount}'
```

```json saída, de um emulador
{
    "media": 163.5,
    "pior": 900.0,
    "pedidos": 100.0
}
```

A saída vem de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Na AWS, um número recém-enviado pode levar alguns minutos para aparecer.

O `period` é o tamanho da fatia: aqui, um resumo a cada 300 segundos. A **estatística** é o jeito de resumir a fatia.

## A média mente

A média deu 163 milissegundos. Parece ótimo. Só que cinco clientes esperaram quase um segundo inteiro:

```py percentil.py
import math
tempos = sorted([120] * 50 + [130] * 45 + [900] * 5)

def percentil(p):
    return tempos[math.ceil(len(tempos) * p / 100) - 1]

print("média:", sum(tempos) / len(tempos))
for p in (50, 90, 99):
    print(f"p{p}: {percentil(p)}")
```

O resultado:

```text saída
média: 163.5
p50: 120
p90: 130
p99: 900
```

O **p99** diz: 99 de cada 100 pedidos levaram isto ou menos. O CloudWatch calcula percentis com um método próprio, aproximado, e a ideia é a mesma.

| Estatística | Use para |
|---|---|
| `Sum` | contar: erros, pedidos, mensagens |
| `Average` | o que é parecido entre todos: CPU |
| `p90`, `p99` | tempo de resposta |
| `Maximum` | limite que não pode encostar: tamanho de fila, memória |

Somar CPU não faz sentido. Tirar média de contagem de erros também não: dez erros em um minuto e zero nos outros nove dão "1 por minuto", e o susto some.

## Dimensão multiplica

Cada combinação de dimensões é **outra métrica**, cobrada à parte. Com `Rota` (10 rotas) e `Loja` (20 lojas), são 200. Ponha `Cliente` como dimensão e cada cliente novo cria uma métrica nova:

```text 200 métricas, ou uma por cliente
rota e loja                    200 métricas  US$     60,00
mais uma para cada cliente  10.000 métricas  US$  3.000,00
----------------------------------------------------------
Total do mês                                 US$  3.060,00
```

São preços de São Paulo em 1º de janeiro de 2027, e mudam. O que tem milhares de valores possíveis (cliente, pedido, endereço IP) vai no [registro](/conceitos/logs-e-logs-insights-no-cloudwatch), e não na dimensão.

E mais: o CloudWatch **não junta** as suas dimensões sozinho. Mandou a métrica com `Rota=/pagar`? Então pergunte com `Rota=/pagar`. A pergunta sem dimensão nenhuma procura outra métrica, que não existe:

```json a resposta da AWS, segundo a documentação: nada encontrado
{ "Label": "Latencia", "Datapoints": [] }
```

(O emulador é mais bonzinho e soma tudo. Por isso esta resposta não foi executada.)

Gráfico vazio e nenhum erro: é o tropeço mais comum de quem começa.

## Quanto tempo fica guardado

| Detalhe | Dura |
|---|---|
| menos de 1 minuto (alta resolução) | 3 horas |
| 1 minuto | 15 dias |
| 5 minutos | 63 dias |
| 1 hora | 455 dias, cerca de 15 meses |

Não há botão de apagar. Uma métrica sem dados novos some da lista em duas semanas e, no fim do prazo, acaba. Para comparar o Natal deste ano com o do ano passado, você terá uma medida por hora.

## O que já vem de graça

Serviços da AWS mandam as métricas básicas sem custo. Duas surpresas:

- a instância EC2 manda de 5 em 5 minutos; para ter de 1 em 1, liga-se o monitoramento detalhado, que é pago;
- **memória e disco** da instância não vêm. A AWS enxerga a máquina por fora. Para medir por dentro, instale o agente do CloudWatch.

Métricas suas: as 10 primeiras são grátis, e cada uma das seguintes custa o valor da tabela acima.

> [!nao] Métricas por OpenTelemetry
>
> Desde 2026, o CloudWatch também recebe métricas no padrão [OpenTelemetry](/conceitos/instrumentar-com-opentelemetry-na-aws), cobradas por gigabyte enviado, consultadas em PromQL e com até 150 etiquetas. É o caminho que a documentação recomenda para métricas novas. As métricas descritas aqui continuam valendo, e são as que os serviços mandam.

> [!atencao] Olhar só a CPU
>
> CPU baixa não quer dizer que o sistema está bem. Um site parado, esperando um banco travado, quase não usa CPU. Comece pelo que o **cliente** sente: pedidos por minuto, erros e tempo de resposta. CPU e memória ajudam a explicar depois.
