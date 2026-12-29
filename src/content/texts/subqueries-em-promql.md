> [!definicao]
>
> Uma **subquery** é uma consulta dentro de outra, repetida ao longo de um período. Você usa quando precisa de uma **janela** sobre algo que **não é uma métrica guardada**, e sim um cálculo, como “o maior movimento do dia”.

> [!analogia] O recorde do velocista
>
> O treinador tem os tempos de cada volta. Para saber o **melhor momento do treino**, ele calcula a velocidade **de volta em volta** e depois procura a maior. São duas contas, e a segunda depende de a primeira ter sido feita muitas vezes.

```animacao
recorde-do-velocista
```

## O problema

Quero o pico de acessos por segundo das últimas três horas. A primeira ideia:

```promql
max_over_time(sum(rate(http_requests_total[5m]))[3h])
```

```text resposta
query error: bad_data: invalid parameter "query": 1:49: parse error: ranges only allowed for vector selectors
```

A janela `[3h]` só se aplica a **métricas guardadas**. O resultado de uma soma não está guardado em lugar nenhum.

## A solução: dois-pontos

```promql
max_over_time(
  sum(rate(http_requests_total[5m]))[3h:1m]
)
```

```text resposta
{} => 6.182
```

Leia `[3h:1m]` assim: “volte três horas e **refaça a conta a cada minuto**”. São 180 resultados. Aí sim o `max_over_time` escolhe o maior.

```text
sum(rate(http_requests_total[5m]))   [3h : 1m]
└──────── a conta ───────────────┘    └┬┘  └┬┘
                                   período  passo
```

Sem o passo, `[3h:]` usa o intervalo de avaliação padrão, que é de 1 minuto se ninguém mudou.

## O que dá para perguntar

**Qual foi a pior taxa de erros da última hora?**

```promql
max_over_time((
    sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))
)[1h:1m])
```

```text resposta
{} => 0.014
```

**Por quantos minutos o forno da loja 1 ficou acima de 90%?**

```promql
sum_over_time((pizzaria_forno_ocupado / pizzaria_forno_vagas > bool 0.9)[1h:1m])
```

```text resposta
{instance="loja-1", job="pizzaria"} => 34
{instance="loja-2", job="pizzaria"} => 19
```

O `bool` transforma cada minuto em 0 ou 1. Somando, sobram os minutos ruins. É uma forma simples de medir “quanto tempo estivemos fora da meta”.

**Qual foi a hora de maior movimento hoje?**

```promql
max_over_time(sum(rate(http_requests_total[1h]))[12h:30m]) * 3600
```

```text resposta
{} => 19637.8
```

Em acessos, na hora mais cheia.

## Você talvez não precise

Se a conta de dentro é só uma **métrica guardada**, a janela comum basta e é mais barata:

```promql
max_over_time(pizzaria_forno_ocupado[1h])
```

```text resposta
{instance="loja-1", job="pizzaria"} => 12
{instance="loja-2", job="pizzaria"} => 8
```

Olha todos os valores reais, sem passo e sem refazer nada.

## O preço

Cada passo é uma consulta inteira. Os números de amostras lidas, contados pelo próprio Prometheus:

```text saída
     360 amostras  sum(rate(http_requests_total[5m]))
   64800 amostras  max_over_time(sum(rate(http_requests_total[5m]))[3h:1m])
  259200 amostras  max_over_time(sum(rate(http_requests_total[5m]))[3h:15s])
```

Em um **gráfico**, isso se repete para cada ponto da linha. Trezentos pontos vezes 180 repetições já derrubam um painel.

E há limite: por padrão, uma consulta que precise de mais de 50 milhões de amostras é cancelada.

## Escolher o passo

- Passo de **1 minuto** serve para quase tudo.
- Menor que o intervalo das visitas não traz nada de novo.
- Grande demais **pula picos**. Com passo de 30 minutos, um pico de 5 minutos some.

## A alternativa: guardar o resultado

Se a consulta aparece em um painel que todo mundo abre, calcule antes. Uma [recording rule](/conceitos/recording-rules) grava `job:http_requests:rate5m` a cada 15 segundos, e a pergunta vira simples e rápida:

```promql
max_over_time(job:http_requests:rate5m[3h])
```

Subquery é para **investigar**. Recording rule é para o **dia a dia**.

> [!nao] Subquery dentro de subquery
>
> Funciona, e o custo multiplica: 60 vezes 60 são 3.600 consultas. Se chegou nesse ponto, grave a parte de dentro.

> [!atencao] Ela se alinha ao relógio
>
> Os passos caem em múltiplos do intervalo, e não a partir de “agora”. Por isso o resultado não muda a cada segundo que você recarrega.
