> [!definicao]
>
> Uma **métrica some** quando a consulta volta **vazia**. O Prometheus não dá erro: ele só diz que não achou nenhuma série que combine com o pedido, **naquele instante**.

> [!analogia] A cadeira vazia
>
> Na chamada, “Joana?”, e silêncio. Ela faltou? Mudou de escola? Está na lista com outro nome? Ou é o primeiro dia, e ela **ainda não chegou**? A cadeira vazia é igual nos quatro casos. É preciso perguntar.

```animacao
cadeira-vazia
```

## Vazio não é zero

`0` é uma medida: “contei, e não houve nenhum”. Vazio é a falta de medida. Um alerta `x > 5` fica calado nos dois casos, e no segundo ele está **cego**.

## Motivo 1: o alvo caiu

A mesma consulta, `pizzaria_forno_vagas`, com a API no ar:

```text saída
pizzaria_forno_vagas{instance="localhost:8000", job="pizzaria"} => 12
```

E três segundos depois de ela cair, junto com o `up`:

```text saída
(vazio)
up{instance="localhost:8000", job="pizzaria"} => 0
```

Ao falhar a coleta, o Prometheus marca as séries daquele alvo como **encerradas**, na hora. É o certo: melhor nada do que um número velho. O passado continua guardado. Veja o gráfico, e a linha estará lá até o momento da queda.

## Motivo 2: ela ainda não nasceu

Quantos erros 502 houve?

```text saída
(vazio)
```

Nenhum pedido falhou desde que o programa subiu, então essa combinação de labels **nunca existiu**. Depois da primeira falha, ela aparece:

```text saída
http_requests_total{instance="localhost:8000", job="pizzaria", metodo="POST", rota="/pedidos", status="502"} => 1
```

E, quando o programa reinicia, volta a não existir:

```text saída
(vazio)
```

Repare no `1` do meio. Ele **nasceu** valendo 1. O `increase` precisa de uma diferença entre duas amostras, e não viu a subida de “nada” para 1. O primeiro erro, às vezes o único, passa despercebido.

A cura é criar as séries **ao iniciar**, com zero:

```py
for status in ("201", "502"):
    PEDIDOS.labels("POST", "/pedidos", status)
```

Se não der para mexer no programa, complete na consulta:

```promql
sum(rate(http_requests_total{status="502"}[5m])) or vector(0)
```

## Motivo 3: a janela é curta

```promql
rate(http_requests_total{rota="/cardapio"}[1s])
```

```text saída
(vazio)
```

A mesma com `[5s]`:

```text saída
{instance="localhost:8000", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 0
```

A coleta aqui é a cada segundo. Em uma janela de um segundo cabe **uma** amostra, e o `rate` precisa de duas. Use pelo menos **quatro vezes** o intervalo de coleta, ou `$__rate_interval` no Grafana.

## Motivo 4: mudou de nome

Uma atualização renomeou a métrica ou um label. Procure por parecidos:

```promql
count by (__name__) ({__name__=~".*forno.*"})
```

E quais labels ela tem hoje? Consulte só o nome, sem filtros, e leia.

## Motivo 5: dois lados que não casam

`erros / total` volta vazio se um lado tem um label que o outro não tem. Rode **cada metade** sozinha e compare os labels. O artigo sobre [operações entre métricas](/conceitos/operacoes-entre-metricas) trata disso.

## O método

Descasque a consulta, de dentro para fora:

1. Só o nome: `http_requests_total`. Vazio? Motivos 1, 2 ou 4.
2. Com os filtros, um por um. Qual deles esvazia?
3. Com o `rate`. Vazio aqui? A janela.
4. A conta inteira. Vazio aqui? Os labels.

Em um minuto se sabe em que camada está o problema.

## Não ser pego de novo

- [ ] `absent()` para as métricas de que os alertas dependem
- [ ] Séries de erro criadas com zero ao iniciar
- [ ] No painel, **No value** escrito como “sem dados”, e não `0`
- [ ] Teste das regras com `promtool` quando um nome muda

> [!nao] O zero preguiçoso
>
> Pôr `or vector(0)` em tudo deixa os painéis bonitos e transforma “não estou vendo” em “está tudo bem”. Use só onde a ausência quer dizer mesmo nenhum.

> [!atencao] Cinco minutos de memória
>
> Se a coleta não falhou, mas a série deixou de vir, o Prometheus a encerra também. Só em casos com horário próprio, como o de alguns exporters, o último valor ainda aparece por até cinco minutos.
