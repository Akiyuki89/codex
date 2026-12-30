> [!definicao]
>
> A **média** soma tudo e divide. O **percentil** põe os valores em fila, do menor ao maior, e aponta uma posição: o **p95** é o valor que 95% dos pedidos **não ultrapassam**. Os 5% que sobram esperaram mais do que isso.

> [!analogia] O rio de um metro
>
> A placa diz: “profundidade **média**: 1 metro”. Quem não sabe nadar entra tranquilo. Na beira são 20 centímetros, e no meio são **quatro metros**. A média é verdadeira, e a pessoa se afoga.

```animacao
rio-de-um-metro
```

## Uma sexta-feira de verdade

Os dados da pizzaria, das 20h às 20h30. Primeiro, o número que muita gente olharia:

```promql
sum(rate(http_request_duration_seconds_sum[30m]))
  / sum(rate(http_request_duration_seconds_count[30m]))
```

```text saída
165 ms
```

Ótimo, não? Agora separando por rota:

```text saída
/cardapio          69 ms
/promocoes         88 ms
/pedidos/:id      103 ms
/pedidos          707 ms
```

O cardápio, rápido e muito acessado, **puxou a média para baixo**. A rota que dá dinheiro está quatro vezes pior do que o número do alto. E mesmo esse 707 ainda é uma média. Os percentis só de `/pedidos`:

```text saída
p50 603 ms
p90 1915 ms
p95 2480 ms
p99 2931 ms
```

Metade espera seiscentos milissegundos, o que é aceitável. Um em cada vinte espera **quase dois segundos e meio, ou mais**. São esses que desistem.

## Engano 1: misturar rotas

O p95 de tudo junto também mente. Se 90% dos acessos são ao cardápio, a demora dos pedidos some no meio. **Separe por rota**, ou ao menos por tipo: leitura e gravação.

## Engano 2: média de percentis

Cada loja informa o seu p95. Para o total, alguém tira a média:

```text saída
loja-1:          2672 ms
loja-2:          981 ms
média dos dois: 1826 ms
p95 verdadeiro:  2480 ms
```

A média dos dois não é o p95 de ninguém. Errou por mais de meio segundo, e para o lado **otimista**. A loja 1 atendeu mais pedidos e pesa mais, e a cauda dela domina o total.

Percentis **não se somam nem se dividem**. O caminho certo é juntar as **faixas** do histograma, com `sum by (le)`, e só então calcular:

```promql
histogram_quantile(0.95,
  sum by (le) (rate(http_request_duration_seconds_bucket{rota="/pedidos"}[30m])))
```

É também o motivo para preferir *Histogram* a *Summary*: o Summary entrega o percentil já pronto de cada servidor, e não há como juntar.

O mesmo vale no **tempo**. O “p95 do mês” não é a média dos p95 de cada dia.

## Engano 3: poucos dados

Com 1.000 pedidos, o p99 descreve os dez piores. Com 20 pedidos, ele é **um** cliente, talvez no elevador. À tarde, com a pizzaria vazia, o p99 pula sem que nada tenha mudado.

| Pedidos na janela | Dá para confiar em |
| --- | --- |
| menos de 50 | mediana, e com cuidado |
| 200 | p90 |
| 1.000 | p95 e p99 |
| 100.000 | p99,9 |

Pouco tráfego? Aumente a janela, de 5 para 30 minutos.

## Qual usar?

- **p50** (mediana): a experiência comum. Se ela sobe, **todos** sentem.
- **p95**: o padrão para alertas e painéis.
- **p99**: quando uma tela faz muitas chamadas. Com 50 chamadas por página, **quatro em cada dez** visitas pegam ao menos uma das piores.
- **Máximo**: para achar o caso absurdo. Não para alerta.

Uma alternativa simples de explicar é contar **quantos ficaram dentro do combinado**: “94% dos pedidos em até 1 segundo”. É direto, soma bem e combina com [SLO](/conceitos/sli-slo-e-sla-na-pratica).

## A média não é inútil

Ela serve para **capacidade**: pedidos por segundo vezes duração média dá quantos estão em andamento ao mesmo tempo. E média e mediana muito distantes já são um aviso de que há uma cauda comprida.

> [!nao] O percentil para no último bucket
>
> Se a última faixa do histograma é 3 segundos, o p99 nunca passa de 3, mesmo que o cliente tenha esperado um minuto. Desconfie de um gráfico que **encosta** em um valor redondo e fica.

> [!atencao] Diga em gente
>
> “p95 de 2,5 s” não comove ninguém. “Ontem à noite, uma em cada vinte pessoas esperou quase três segundos olhando para uma tela parada” muda a prioridade da reunião.
