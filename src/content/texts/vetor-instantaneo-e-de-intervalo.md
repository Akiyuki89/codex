> [!definicao]
>
> No PromQL, escrever o nome de uma métrica devolve um **vetor instantâneo**: uma lista de séries, cada uma com **um** valor, o mais recente. Acrescentar uma janela entre colchetes, como `[1m]`, devolve um **vetor de intervalo**: as mesmas séries, cada uma com **vários** valores.

> [!analogia] A foto e o filme
>
> Uma **foto** da rua mostra onde o carro está. Para saber a **velocidade**, você precisa de alguns segundos de **filme**. Nenhuma foto sozinha diz se o carro anda ou está parado.

```animacao
a-foto-e-o-filme
```

## O cenário deste módulo

A pizzaria da Nina cresceu. São duas lojas, `loja-1` e `loja-2`, cada uma com o próprio servidor. Todas as consultas deste módulo olham para os mesmos dados fictícios, gravados até **sexta-feira, às 20h30**, no auge do movimento. Os resultados foram arredondados.

## A foto

```promql
pizzaria_forno_ocupado
```

```text resposta
pizzaria_forno_ocupado{instance="loja-1", job="pizzaria"} => 11
pizzaria_forno_ocupado{instance="loja-2", job="pizzaria"} => 8
```

Duas séries, um valor para cada. Leia assim: “às 20h30, o forno da loja 1 tem 11 pizzas”.

O nome “vetor” assusta à toa. Aqui ele quer dizer apenas **lista**.

## O filme

```promql
pizzaria_forno_ocupado[1m]
```

```text resposta
pizzaria_forno_ocupado{instance="loja-1", job="pizzaria"} =>
12 @[1797636555]
11 @[1797636570]
11 @[1797636585]
11 @[1797636600]
pizzaria_forno_ocupado{instance="loja-2", job="pizzaria"} =>
5 @[1797636555]
7 @[1797636570]
7 @[1797636585]
8 @[1797636600]
```

Agora cada série traz **quatro** valores. O Prometheus visita a cada 15 segundos, e em um minuto cabem quatro visitas. O número depois do `@` é a hora de cada uma.

As unidades da janela: `s`, `m`, `h`, `d` e `w`. Dá para juntar: `[1h30m]`.

## Quem usa o quê

| Quero | Preciso de | Exemplo |
| --- | --- | --- |
| Ver o valor de agora | foto | `pizzaria_forno_ocupado` |
| Comparar com um limite | foto | `pizzaria_forno_ocupado > 10` |
| Saber a velocidade | filme | `rate(http_requests_total[5m])` |
| O maior valor da última hora | filme | `max_over_time(pizzaria_forno_ocupado[1h])` |

Repare no caminho: a função **recebe um filme e devolve uma foto**. O maior valor da última hora é um número só por loja:

```promql
max_over_time(pizzaria_forno_ocupado[1h])
```

```text resposta
{instance="loja-1", job="pizzaria"} => 12
{instance="loja-2", job="pizzaria"} => 8
```

## Os dois erros que todo mundo vê

Pedir velocidade de uma foto:

```promql
rate(http_requests_total)
```

```text resposta
query error: bad_data: invalid parameter "query": 1:6: parse error: expected type range vector in call to function "rate", got instant vector
```

“Esperava um range vector, recebeu um instant vector.” Tradução: **faltou a janela**. Ponha `[5m]`.

E o contrário, somar um filme:

```promql
sum(http_requests_total[5m])
```

```text resposta
query error: bad_data: invalid parameter "query": 1:5: parse error: expected type instant vector in aggregation expression, got range vector
```

Aqui **sobrou** a janela, ou faltou a função que a resume.

## Como um gráfico nasce

Um gráfico não usa filme. O Grafana pede a **mesma consulta** muitas vezes, uma para cada ponto da linha: às 20h00, 20h01, 20h02… Cada resposta é uma foto, e a linha liga as fotos.

O forno, a cada cinco minutos:

```text saída
{instance="loja-1"}  11  10  12  12  12  11  11
{instance="loja-2"}  8  8  6  8  6  8  8
```

O espaço entre as fotos se chama **passo** (*step*). Com passo de cinco minutos, um pico de um minuto pode cair entre duas fotos e sumir do desenho.

## E se não houver valor exatamente agora?

A visita foi há 12 segundos, e não neste instante. O Prometheus usa então o **último valor conhecido**, desde que tenha no máximo **5 minutos**. Se a visita falhar ou o alvo sumir da lista, ele marca a série como encerrada, e ela desaparece logo.

É por isso que visitar de dez em dez minutos dá gráficos cheios de buracos.

## Os outros dois tipos

- **Escalar**: um número solto, como o `10` em `> 10`.
- **Texto**: quase nunca aparece.

Para virar escalar, uma lista de um item só usa `scalar()`. Para o contrário, `vector(0)`.

> [!nao] Pôr uma janela em um Gauge por hábito
>
> Se você quer a temperatura de agora, não precisa de janela nenhuma. Ela só entra quando a pergunta fala de um **período**.

> [!atencao] Teste na aba Table
>
> Na tela do Prometheus, um vetor de intervalo só aparece em **Table**. Na aba Graph, ele dá erro, porque não há como desenhar um filme dentro de cada ponto.
