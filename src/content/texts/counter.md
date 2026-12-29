> [!definicao]
>
> Um **counter**, ou contador, é uma métrica que **só aumenta**. Serve para contar acontecimentos: pedidos, erros, bytes enviados. A única vez em que ele diminui é quando o programa **reinicia** e ele volta a zero.

> [!analogia] O hodômetro do carro
>
> O painel marca **84.312 km**. Isso diz se você está correndo? Não. Mas anote o número agora e daqui a uma hora: a **diferença** diz que você andou 90 km, logo a velocidade média foi 90 por hora. O contador é o hodômetro. A velocidade você calcula.

```animacao
hodometro-do-carro
```

## Criando um

Em Python, com a biblioteca oficial:

```py contador.py
from prometheus_client import Counter, generate_latest, disable_created_metrics

disable_created_metrics()
pedidos = Counter("pedidos_total", "Pedidos recebidos.", ["canal"])

pedidos.labels("site").inc()
pedidos.labels("site").inc()
pedidos.labels("telefone").inc(3)

print("\n".join(l for l in generate_latest().decode().split("\n") if "pedidos" in l))
```

O resultado:

```text saída
# HELP pedidos_total Pedidos recebidos.
# TYPE pedidos_total counter
pedidos_total{canal="site"} 2.0
pedidos_total{canal="telefone"} 3.0
```

- `inc()` soma 1. `inc(3)` soma 3.
- Não existe `dec()`. Tentar somar um número negativo dá erro.
- O texto entre aspas é a explicação, que aparece na linha `# HELP`.
- `site` e `telefone` viraram dois contadores separados. Quem fez isso foi o rótulo `canal`.

## O valor cru não diz nada

A API da Nina atende clientes há meio minuto. Olhamos o contador de 4 em 4 segundos:

```text saída
20  54  88  116  151  192
```

Só sobe. O gráfico disso é sempre uma ladeira, e uma ladeira parece igual em uma noite boa e em uma péssima.

O que você quer saber é **quão inclinada** ela está. É o trabalho do `rate`:

```promql
sum(rate(http_requests_total{rota="/cardapio"}[20s]))
```

```text resposta
{} => 8.666666666666668
```

São requisições **por segundo**, em média, nos últimos 20 segundos. Agora sim dá para comparar com ontem.

## Quando o programa reinicia

Beto publicou uma versão nova, e a API reiniciou. O contador vive na **memória** do programa, então voltou a zero:

```text saída
35  74  99  132  171  210  34  70  96  126
```

Uma conta ingênua, “valor do fim menos valor do começo”, daria isto:

```promql
sum(delta(http_requests_total{rota="/cardapio"}[44s]))
```

```text resposta
{} => 113.32818624802968
```

Um número sem sentido para quem quer contar visitas. Já o `increase` faz a conta certa:

```promql
sum(increase(http_requests_total{rota="/cardapio"}[44s]))
```

```text resposta
{} => 337.39721481185995
```

Ele sabe que um contador **não pode diminuir**. Se diminuiu, houve reinício. Então ele soma o que havia antes da queda com o que veio depois. O `rate` faz o mesmo.

É por isso que o tipo importa. Só um contador permite essa correção.

O resultado tem casas decimais porque a janela de tempo não cai exatamente em cima das coletas, e o Prometheus estima as pontas. É uma estimativa muito boa, e não uma contagem de caixa.

## As três formas de ler um contador

| Quero saber | Uso |
| --- | --- |
| Quantos por segundo, em média | `rate(x_total[5m])` |
| Quantos no total do período | `increase(x_total[1h])` |
| Quantas vezes reiniciou | `resets(x_total[1h])` |

## Counter ou gauge?

Faça uma pergunta: **o número pode descer por um motivo normal?**

- Pedidos recebidos: nunca “desrecebe”. Counter.
- Pizzas no forno: entram e saem. Gauge.
- Bytes enviados: counter.
- Memória em uso: gauge.

> [!nao] Usar um gauge para contar
>
> Se você escolhe gauge para contar pedidos, o primeiro reinício estraga todos os gráficos, porque o Prometheus passa a achar normal que o número desça.

> [!nao] Somar antes de tirar a taxa
>
> `rate(sum(...))` esconde o reinício de uma máquina no meio da soma das outras. Primeiro o `rate`, depois o `sum`. Sempre.

> [!atencao] O contador que ainda não existe
>
> Um contador com rótulo só aparece depois do primeiro `inc()`. Quem procura erros e não acha nada não sabe se houve zero erros ou se a métrica sumiu. Crie os rótulos conhecidos já no início, com valor zero.
