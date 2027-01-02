> [!definicao]
>
> "Menos de 50 pedidos por minuto" é um desastre ao meio-dia e normal às 4h. A **detecção de anomalia** aprende o desenho da semana e avisa quando o número sai dele. O **alarme composto** resolve outro problema: o banco caiu, e trinta alarmes tocam de uma vez. Ele observa outros alarmes e manda **um aviso só**.

> [!analogia] O movimento da rua
>
> Dona Lurdes mora em frente à quitanda há trinta anos. Rua cheia na quarta às 10h? É dia de feira. Rua **vazia** na quarta às 10h? Ela vai à janela ver o que houve. Ela não tem um número na cabeça. Tem o **costume da rua**. E quando ouve sirene, vizinho gritando e cheiro de fumaça, liga uma vez para os bombeiros, e não três.

```animacao
movimento-da-rua-aws
```

## O limite que não serve

Veja quatro semanas de pedidos, hora a hora, e uma quarta-feira em que o site travou das 11h às 13h:

```py faixa.py
import random, statistics as st
random.seed(11)
DIA = [8, 5, 4, 4, 6, 15, 40, 80, 120, 150, 180, 220, 240, 200, 160, 150, 170, 210, 230, 190, 130, 80, 40, 18]

def pedidos(dia, hora):
    fim_de_semana = 0.5 if dia % 7 >= 5 else 1
    return max(0, random.gauss(DIA[hora] * fim_de_semana, DIA[hora] * .08 + 1))

historia = {}
for d in range(28):
    for h in range(24):
        historia.setdefault((d % 7, h), []).append(pedidos(d, h))

def faixa(dia, hora, largura=3):
    xs = historia[(dia % 7, hora)]
    m, s = st.mean(xs), max(st.stdev(xs), 2)
    return max(0, m - largura * s), m + largura * s

print("hora  pedidos   faixa do normal   fixo<50   anomalia")
for h in (3, 7, 10, 11, 12, 13, 22):
    v = pedidos(30, h) * (0.35 if h in (11, 12) else 1)
    a, b = faixa(30, h)
    print(f"{h:>3}h{v:>9.0f}{a:>10.0f} a {b:<6.0f}{'TOCA' if v < 50 else '-':>8}{'TOCA' if not a <= v <= b else '-':>11}")
```

```text uma quarta-feira com problema às 11h e 12h
hora  pedidos   faixa do normal   fixo<50   anomalia
  3h        7         0 a 10        TOCA          -
  7h       71        65 a 101          -          -
 10h      194       129 a 253          -          -
 11h       73       155 a 267          -       TOCA
 12h       86       174 a 322          -       TOCA
 13h      186       120 a 271          -          -
 22h       38        24 a 56        TOCA          -
```

O limite fixo tocou de madrugada e às 22h, à toa, e ficou **calado** no horário do problema, porque oitenta pedidos ainda é mais que cinquenta. Este programa é uma versão de brinquedo. O modelo da AWS também acompanha crescimento e mudanças de hábito, e se refaz sozinho.

## Na AWS

```bash
aws cloudwatch put-metric-alarm --alarm-name pedidos-fora-do-costume \
  --comparison-operator LessThanLowerThreshold --threshold-metric-id faixa \
  --evaluation-periods 5 --datapoints-to-alarm 4 \
  --metrics '[
    {"Id":"pedidos","ReturnData":true,"MetricStat":{"Period":300,"Stat":"Sum",
      "Metric":{"Namespace":"Quitanda","MetricName":"Pedidos"}}},
    {"Id":"faixa","Expression":"ANOMALY_DETECTION_BAND(pedidos, 3)"}]' \
  --alarm-actions arn:aws:sns:sa-east-1:123456789012:plantao
```

O `3` é a largura da faixa. Maior, mais tolerante. Comece em 3 e olhe a faixa desenhada no gráfico por uma semana **antes** de ligar o aviso.

Escolha o lado que importa: `LessThanLowerThreshold` só para queda, `GreaterThanUpperThreshold` só para subida. Mais vendas que o normal não deve acordar ninguém.

O emulador não tem esse modelo, e o comando vem da documentação.

## Onde ele erra

- **Feriado e promoção.** O modelo não lê calendário. Dá para excluir datas do aprendizado.
- **Métrica nova.** Com três dias de história, a faixa é um chute.
- **Piora devagar.** Se a lentidão cresce 1% por dia, o modelo se acostuma. Para o que tem limite combinado, como tempo de resposta, use limite fixo ou uma [meta](/conceitos/metas-de-servico-slo-na-aws).

## Trinta alarmes, um aviso

Cada alarme continua existindo, para quem for investigar, só que **sem ação**. A ação fica no composto:

```bash
aws cloudwatch put-composite-alarm --alarm-name loja-com-problema \
  --alarm-rule '(ALARM("loja-erros") OR ALARM("loja-lenta")) AND NOT ALARM("publicando-agora")' \
  --alarm-actions arn:aws:sns:sa-east-1:123456789012:plantao
```

Para ver a regra funcionando, um pequeno avaliador em Python:

```py composto.py
import re
REGRA = '(ALARM("loja-erros") OR ALARM("loja-lenta")) AND NOT ALARM("publicando-agora")'

def avalia(regra, tocando):
    py = re.sub(r'ALARM\("([^"]+)"\)', lambda m: str(m[1] in tocando), regra)
    return eval(py.replace("AND", "and").replace("OR", "or").replace("NOT", "not"))

for tocando in [set(), {"loja-lenta"}, {"loja-erros", "loja-lenta"}, {"loja-erros", "publicando-agora"}]:
    print("AVISA" if avalia(REGRA, tocando) else "quieto", "<-", ", ".join(sorted(tocando)) or "nada tocando")
```

O resultado:

```text saída
quieto <- nada tocando
AVISA <- loja-lenta
AVISA <- loja-erros, loja-lenta
quieto <- loja-erros, publicando-agora
```

| Na regra | Verdadeiro quando |
|---|---|
| `ALARM("x")`, `OK("x")`, `INSUFFICIENT_DATA("x")` | `x` está naquele estado |
| `AND`, `OR`, `NOT` | como em português |
| `AT_LEAST(2, ALARM, ("a", "b", "c"))` | pelo menos dois dos três; aceita também porcentagem |

O último é bom para várias cópias: uma máquina ruim em dez não é emergência, e três são.

## Silêncio com hora para acabar

Toda terça às 2h há manutenção, e o alarme toca. A saída errada é desligar as ações e esquecer de religar. A **regra de silêncio** (*alarm mute rule*) cala os avisos em um horário e volta sozinha:

```bash
aws cloudwatch put-alarm-mute-rule --name manutencao-de-terca \
  --rule '{"Schedule":{"Expression":"cron(0 2 * * TUE)","Duration":"PT2H","Timezone":"America/Sao_Paulo"}}' \
  --mute-targets '{"AlarmNames":["loja-com-problema"]}'
```

O alarme continua medindo e mudando de estado. Só as ações param.

## Limites e custo

| | São Paulo, janeiro de 2027 |
|---|---|
| Alarme com faixa de anomalia | três métricas: o valor e as duas bordas, US$ 0,405 por mês |
| Alarme composto | US$ 0,675 por mês |
| Alarmes dentro de um composto | até 100 |
| Ações do composto | SNS, Lambda e itens do Systems Manager. Não muda o número de servidores |

> [!atencao] Composto que esconde
>
> Um `AND` mal escolhido cala um problema real. "Erros altos **e** lentidão alta" não avisa quando o site falha depressa, que é como um banco fora do ar costuma falhar. Para cada regra com `AND`, escreva ao lado um caso em que ela fica quieta, e pergunte se você aceita dormir nele.
