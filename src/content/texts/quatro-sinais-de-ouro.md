> [!definicao]
>
> Os **quatro sinais de ouro** são os números que o livro de engenharia de confiabilidade do Google recomenda medir em qualquer serviço usado por pessoas: **latência** (demora), **tráfego** (movimento), **erros** (falhas) e **saturação** (lotação).

> [!analogia] Os sinais vitais no pronto-socorro
>
> Chega um paciente, e ninguém começa pela ressonância. Medem **temperatura, pressão, pulso e respiração**. Quatro números, em um minuto, que dizem se é grave e para qual sala ele vai. Depois vem o exame detalhado. Todo serviço novo merece a mesma triagem.

```animacao
sinais-vitais-do-servico
```

## Uma noite de sexta

A API da Nina está no ar, o Prometheus busca os números, e o movimento é de sexta-feira. Para complicar, a cobrança no banco está lenta para uma parte dos clientes e às vezes falha.

## 1. Latência: quanto demora

```promql
histogram_quantile(0.95,
  sum by (rota, le) (rate(http_request_duration_seconds_bucket[1m])))
```

```text resposta
{rota="/pedidos/:id"} => 0.02383125
{rota="/pedidos"} => 0.807894736842105
{rota="/cardapio"} => 0.008974999999999999
```

O número está em segundos e quer dizer: “95 em cada 100 requisições foram **mais rápidas** que isso”. É o **percentil 95**, ou p95. Usamos ele, e não a média, porque a média mistura todo mundo e esconde quem esperou muito.

O cardápio está ótimo. Fazer um pedido, para uma parte dos clientes, passa de meio segundo.

## 2. Tráfego: quanto movimento

```promql
sum(rate(http_requests_total[1m]))
```

```text resposta
{} => 13.962081723331565
```

São requisições por segundo. Sozinho, o tráfego não é bom nem ruim. Ele dá **contexto** aos outros: demora com o dobro do movimento é uma história, e demora com o movimento de sempre é outra.

Uma queda brusca também é sinal. Se o tráfego de sexta cai a zero, talvez ninguém esteja conseguindo chegar até você.

## 3. Erros: que parte dá errado

```promql
sum by (rota) (rate(http_requests_total{status=~"5.."}[1m]))
  /
sum by (rota) (rate(http_requests_total[1m]))
```

```text resposta
{rota="/pedidos"} => 0.048231964491482184
```

É a **proporção**, e não a quantidade. Dez falhas em um milhão são ruído. Dez em vinte são um incêndio.

Só aparece a rota que falhou. As outras não têm nenhuma requisição com status 5xx, então a divisão não tem o que mostrar.

## 4. Saturação: quão cheio está

Todo serviço tem um recurso que **acaba primeiro**. Pode ser memória, disco, conexões do banco. Na pizzaria, é o forno, onde cabem 12:

```promql
pizzaria_forno_ocupado / pizzaria_forno_vagas
```

```text resposta
{instance="localhost:8000", job="pizzaria"} => 0.9166666666666666
```

O número vai de 0, vazio, a 1, lotado. É o único dos quatro que olha para a **frente**: o forno enche antes de a fila crescer, e a fila cresce antes de o cliente reclamar.

Costuma-se agir bem antes do 1. Muitos sistemas já ficam lentos com 80% de ocupação.

## Lendo os quatro juntos

| O que você vê | O que costuma ser |
| --- | --- |
| Latência sobe, tráfego normal | uma dependência ficou lenta |
| Latência e tráfego sobem, saturação perto de 1 | faltou capacidade |
| Erros sobem de repente, tráfego normal | mudança recente ou serviço externo caiu |
| Tráfego cai a quase zero, sem erros | o problema está antes de você: rede, DNS, link |
| Saturação sobe devagar, dia após dia | vazamento ou crescimento, há tempo de agir |

No nosso caso, é a primeira linha com um pouco da terceira: o banco.

> [!nao] Misturar a demora das falhas com a dos sucessos
>
> Um erro devolvido em 2 ms puxa a latência para baixo. O gráfico “melhora” justamente quando tudo está quebrando. Olhe a latência das respostas boas em separado.

> [!atencao] Quatro por serviço, não quarenta
>
> Quando uma tela tem quarenta gráficos, ninguém sabe para qual olhar às 3h da manhã. Estes quatro ficam no topo. O resto vem depois, para investigar.
