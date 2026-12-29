> [!definicao]
>
> **RED** e **USE** são duas listas de verificação. **RED** serve para **serviços**: *Rate* (quantos pedidos), *Errors* (quantos falham) e *Duration* (quanto demoram). **USE** serve para **recursos**: *Utilization* (quanto está em uso), *Saturation* (quanto há de fila) e *Errors* (quantas falhas).

> [!analogia] O salão e a cozinha
>
> No **salão**, você pergunta: quantas mesas pediram, quantas reclamaram, quanto esperaram? No **forno**, as perguntas são outras: quanto está ocupado, tem pizza esperando vaga, alguma queimou? Ninguém pergunta ao forno se ele foi bem atendido. Cada lugar tem a sua lista.

```animacao
salao-e-cozinha
```

## Primeiro: isto é serviço ou recurso?

- **Serviço** recebe pedidos e responde. Uma API, uma página, um banco visto por quem consulta.
- **Recurso** é consumido e pode acabar. Processador, memória, disco, conexões, vagas no forno.

Escolhida a lista, basta preencher. A graça das duas é essa: você **não precisa inventar** o que medir.

## RED na API da pizzaria

***Rate*, a taxa.** Requisições por segundo em cada rota:

```promql
sum by (rota) (rate(http_requests_total[1m]))
```

```text resposta
{rota="/cardapio"} => 8.052140627963515
{rota="/pedidos/:id"} => 3.2760315188716658
{rota="/pedidos"} => 2.623356290084594
```

***Errors*, os erros.** A mesma conta, só com as falhas:

```promql
sum by (rota) (rate(http_requests_total{status=~"5.."}[1m]))
```

```text resposta
{rota="/pedidos"} => 0.1396291332137314
```

***Duration*, a duração.** O tempo que cobre 95 de cada 100 requisições, em segundos:

```promql
histogram_quantile(0.95,
  sum by (rota, le) (rate(http_request_duration_seconds_bucket[1m])))
```

```text resposta
{rota="/cardapio"} => 0.009094961240310076
{rota="/pedidos/:id"} => 0.0238125
{rota="/pedidos"} => 0.18541666666666654
```

Duas métricas bastaram para as três letras: um **contador** de requisições e um **histograma** de duração. Quem instrumenta isso em todos os serviços ganha o mesmo painel para todos eles.

## USE no forno

***Utilization*, a utilização.** Quanto do forno ficou ocupado, em média, no último minuto. De 0 a 1:

```promql
avg_over_time(pizzaria_forno_ocupado[1m]) / pizzaria_forno_vagas
```

```text resposta
{instance="localhost:8000", job="pizzaria"} => 0.9861111111111112
```

***Saturation*, a saturação.** Há trabalho **esperando** por vaga? No forno, seriam as pizzas na bancada.

***Errors*, os erros.** Pizzas queimadas. Em um disco, seriam as falhas de leitura.

A API da Nina ainda não conta as duas últimas. A lista serviu para mostrar o **buraco**, e Beto anotou para a próxima semana.

## USE na máquina

Em um servidor Linux, o **Node Exporter** já traz quase tudo:

| Recurso | Utilização | Saturação | Erros |
| --- | --- | --- | --- |
| Processador | tempo ocupado | fila de tarefas | raro |
| Memória | parte em uso | uso de *swap*, processos mortos | raro |
| Disco | espaço e tempo ocupado | fila de leitura e escrita | falhas de E/S |
| Rede | bytes sobre o limite | pacotes descartados | pacotes com erro |

*Swap* é o pedaço de disco usado quando a memória acaba. É muito mais lento.

Um exemplo, a parte da memória em uso:

```promql
1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes
```

```text resposta
{instance="localhost:9100", job="maquina"} => 0.515701589396852
```

## Utilização e saturação não são a mesma coisa

Um forno **100% ocupado sem ninguém esperando** está sendo bem aproveitado. Um forno 100% ocupado com dez pizzas na bancada é um problema. A diferença é a **fila**.

E a média engana: um processador que fica no máximo por 10 segundos e ocioso por 50 aparece como 17% de uso. Quem pediu durante aqueles 10 segundos esperou.

## Usando os dois juntos

**A ordem da investigação**

```fluxo
RED do serviço | o cliente está sofrendo?
RED do que ele chama | banco, pagamento
USE da máquina | algum recurso no limite?
```

Comece pelo RED. Se estiver bem, o processador a 90% pode esperar até amanhã. Se estiver mal, o USE ajuda a achar a peça.

E os [quatro sinais de ouro](/conceitos/quatro-sinais-de-ouro)? São o RED com a saturação do USE no final. As três receitas dizem quase a mesma coisa, então escolha uma e aplique em **todos** os serviços.

> [!nao] Alertar pela lista USE inteira
>
> Processador alto não acorda ninguém se os pedidos saem rápidos. O alerta vem do **RED**. O USE fica no painel, para investigar. A exceção é o recurso que vai **acabar**, como disco enchendo.

> [!atencao] Não serve para tudo
>
> Um processamento que roda uma vez por noite não tem taxa nem percentil. Para ele, a pergunta é outra: quando terminou bem pela última vez?
