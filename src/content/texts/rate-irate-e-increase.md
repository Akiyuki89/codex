> [!definicao]
>
> Um **contador** só cresce: 28.699 pedidos desde que o servidor ligou. **`rate`**, **`increase`** e **`irate`** transformam esse total em **velocidade** ou em **quantidade no período**. São as funções mais usadas do PromQL.

> [!analogia] A viagem de carro
>
> O hodômetro marca 84.210 km. Sozinho, não diz nada. **rate** é a velocidade média do último trecho. **increase** é quantos quilômetros o trecho teve. **irate** é olhar o velocímetro por um segundo: pode pegar bem a hora da ultrapassagem.

```animacao
viagem-de-carro
```

## O valor cru

```promql
http_requests_total{rota="/cardapio", status="200"}
```

```text resposta
http_requests_total{instance="loja-1", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 78156
http_requests_total{instance="loja-2", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 3087
```

A loja 1 teve muito mais acessos do que a loja 2? Não. A loja 2 **reiniciou** às 19h10 e voltou a contar do zero. O total cru depende de quando cada servidor ligou, e por isso engana.

## rate: por segundo

```promql
rate(http_requests_total{rota="/cardapio", status="200"}[5m])
```

```text resposta
{instance="loja-1", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 1.172
{instance="loja-2", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 0.800
```

São acessos **por segundo**, na média dos últimos cinco minutos. Agora a comparação faz sentido.

Quer por minuto? Multiplique por 60. O Grafana também faz isso ao escolher a unidade.

## increase: no período

```promql
increase(http_requests_total{rota="/cardapio", status="200"}[1h])
```

```text resposta
{instance="loja-1", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 4157.3
{instance="loja-2", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 2518.5
```

Quantos acessos na última hora. É o próprio `rate` multiplicado pelos segundos da janela, só que mais fácil de ler.

### Por que o número é quebrado?

Ninguém fez uma fração de acesso. O Prometheus só enxerga as visitas **dentro** da janela, e elas quase nunca coincidem com as bordas. Ele então **estima** o pedacinho que falta de cada lado. Em contadores que crescem devagar, isso aparece bastante:

```promql
increase(http_requests_total{rota="/pedidos", status="500", instance="loja-1"}[10m])
```

```text resposta
{instance="loja-1", job="pizzaria", metodo="POST", rota="/pedidos", status="500"} => 31.795
```

Se precisa de um número exato, como o fechamento do caixa, use o **banco de dados**. Métrica serve para tendência.

## O reinício

Às 19h10 o contador da loja 2 caiu para zero. Uma subtração comum daria um número negativo. As três funções percebem a queda e continuam a conta:

```promql
increase(http_requests_total{instance="loja-2", rota="/cardapio", status="200"}[3h])
```

```text resposta
{instance="loja-2", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 4081.7
```

Três horas de acessos, com o reinício no meio, e a conta segue certa. É por isso que elas só servem para **contadores**: em uma temperatura, qualquer queda seria lida como reinício.

## irate: o instante

`irate` olha só os **dois últimos** valores da janela.

```text saída
rate    3.74  3.73  3.65  3.65  3.69  3.66  3.66  3.71  3.73  3.66  3.75
irate   4.33  3.4  3.13  4.2  4.53  2.4  3.2  3.47  3.47  3.73  4.4
```

O mesmo período, nas duas funções. O `rate` anda macio. O `irate` pula de um lado para outro.

| | Use para | Não use para |
| --- | --- | --- |
| `rate` | painéis e alertas | |
| `increase` | “quantos na última hora” | contas exatas |
| `irate` | ver um pico curto, com zoom | alertas: um respiro de um segundo o zera |

## Que janela usar?

A regra: **quatro vezes o intervalo das visitas**, no mínimo. Visitando a cada 15 segundos, dá 1 minuto. Assim, se uma visita falhar, ainda sobram valores.

- Janela **curta**: reage rápido e treme.
- Janela **longa**: linha lisa, que demora a mostrar o problema.

Com menos de dois valores na janela, a resposta é vazia:

```promql
rate(http_requests_total{rota="/cardapio"}[15s])
```

```text resposta
(vazio)
```

No Grafana, use a janela **`$__rate_interval`**. Ele calcula um tamanho seguro conforme o zoom.

## E para um Gauge?

Memória e temperatura sobem e descem. Para elas existem outras funções: `delta` (diferença no período) e `deriv` (inclinação).

> [!nao] Somar antes do rate
>
> `rate(sum(...))` esconde o reinício de cada servidor. A ordem é **rate por dentro, sum por fora**.

> [!atencao] Um erro único pode não aparecer
>
> Se uma série **nasce** já valendo 1, não houve crescimento dentro dela, e o `rate` dá zero. Por isso convém criar o contador de erros com zero logo ao ligar o programa.
