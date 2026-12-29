> [!definicao]
>
> O **`offset`** faz a consulta olhar para **trás no tempo**. `offset 1h` é uma hora antes, `offset 1w`, uma semana. Serve para comparar o agora com um momento parecido.

> [!analogia] As marcas de altura na parede
>
> A criança tem 1,20 m. Isso é muito ou pouco? O número sozinho não responde. A **marca do ano passado** na parede responde na hora: cresceu seis centímetros.

```animacao
marcas-na-parede
```

## Hoje está normal?

São 20h30 de sexta, com estes acessos por segundo:

```promql
sum(rate(http_requests_total[5m]))
```

```text resposta
{} => 6.182
```

E na sexta passada, à mesma hora?

```promql
sum(rate(http_requests_total[5m] offset 1w))
```

```text resposta
{} => 4.846
```

Juntando:

```promql
sum(rate(http_requests_total[5m]))
  / sum(rate(http_requests_total[5m] offset 1w))
```

```text resposta
{} => 1.276
```

**1** seria igual. Está quase 30% acima. Ou a promoção funcionou, ou vale olhar de onde vem o movimento.

## Por que não comparar com ontem

```promql
sum(rate(http_requests_total[5m]))
  / sum(rate(http_requests_total[5m] offset 1d))
```

```text resposta
{} => 1.994
```

Parece um dia extraordinário. Só que **sexta sempre vende mais do que quinta**. A comparação com ontem inventou uma novidade. Negócios têm ritmo semanal, então `1w` costuma ser a escolha certa.

## Onde ele se encaixa

O `offset` fica **colado no seletor**, depois dos colchetes:

```text
rate( http_requests_total[5m] offset 1w )     certo
rate( http_requests_total[5m] ) offset 1w     errado
```

```text resposta
query error: bad_data: invalid parameter "query": 1:1: parse error: offset modifier must be preceded by an instant vector selector or range vector selector or a subquery
```

“O offset precisa vir depois de um seletor.” Ele não desloca o resultado de uma função. Desloca **de onde os dados são lidos**.

## Quanto mudou

A subtração também serve. O disco, comparado com o de um dia antes, em GB:

```promql
(node_filesystem_avail_bytes - node_filesystem_avail_bytes offset 1d) / 1e9
```

```text resposta
{instance="loja-1", job="maquinas", mountpoint="/"} => -10.722
{instance="loja-2", job="maquinas", mountpoint="/"} => -0.040
```

A loja 1 perdeu espaço em um dia. A loja 2 está quase igual, porque uma limpeza roda toda madrugada.

## Alertar pela falta de movimento

Um limite fixo do tipo “menos de 1 acesso por segundo” dispararia toda madrugada. Com o passado, a regra entende a hora:

```promql
  sum(rate(http_requests_total[10m]))
    < 0.5 * sum(rate(http_requests_total[10m] offset 1w))
```

“Metade do movimento da semana passada, à mesma hora.” Se o site parou de receber clientes, isso pega. Se é madrugada, não incomoda.

Uma semana estranha estraga a comparação. Uma saída é usar a **mediana de três semanas**, juntando as três com `or` e o `quantile`. Vale o trabalho só nas métricas mais importantes.

## O dia que engana

- **Feriado** na semana passada faz hoje parecer um recorde.
- Uma **pane** na semana passada, também.
- **Horário de verão**, onde existe, desloca tudo uma hora.
- **Fim do mês** e datas de pagamento têm ritmo mensal, e não semanal.

## O modificador @

Em vez de “há quanto tempo”, um **momento exato**, em segundos desde 1970:

```promql
sum(rate(http_requests_total[5m] @ 1797636600))
```

Em um gráfico, `@ end()` prende a consulta ao fim do período mostrado. É útil para escolher os maiores uma única vez e desenhá-los inteiros:

```promql
  sum by (sabor) (rate(pizzaria_pizzas_total[5m]))
and
  topk(2, sum by (sabor) (rate(pizzaria_pizzas_total[1h] @ end())))
```

É a solução para o `topk` que troca de linha.

## E o futuro?

`offset -1h` existe, com número negativo. Ele só faz sentido ao olhar um período que já passou.

> [!nao] Comparar além da retenção
>
> Com 15 dias guardados, `offset 4w` devolve vazio. O alerta que depende dele nunca dispara, em silêncio.

> [!atencao] No Grafana, desenhe os dois
>
> Um painel com a linha de hoje forte e a da semana passada apagada, atrás, responde “está normal?” sem precisar de conta nenhuma.
