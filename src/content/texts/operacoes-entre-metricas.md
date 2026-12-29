> [!definicao]
>
> Você pode fazer contas **entre métricas**: dividir erros pelo total, comparar uso com limite. Como cada lado é uma **lista** de séries, o Prometheus precisa saber **quem faz par com quem**. O par se forma quando os **rótulos são iguais**.

> [!analogia] O pé de meia
>
> Sai da secadora um monte de meias. Você forma os pares pelo **desenho**. Meia sem par vai para a gaveta e **ninguém percebe**. Se uma tem etiqueta e a outra não, um comprador rigoroso diria que não são iguais, até você avisar: “**ignore a etiqueta**”.

```animacao
pe-de-meia
```

## O caso simples

```promql
pizzaria_forno_ocupado / pizzaria_forno_vagas
```

```text resposta
{instance="loja-1", job="pizzaria"} => 0.917
{instance="loja-2", job="pizzaria"} => 1
```

Os dois lados têm `instance` e `job` iguais. Loja 1 com loja 1, loja 2 com loja 2. O **nome** da métrica não conta e some do resultado, porque a divisão já é outra coisa.

## A conta mais famosa

Que parte dos acessos deu erro?

```promql
  sum by (instance) (rate(http_requests_total{status=~"5.."}[5m]))
/ sum by (instance) (rate(http_requests_total[5m]))
```

```text resposta
{instance="loja-1"} => 0.015
{instance="loja-2"} => 0
```

O truque é agregar os dois lados **pelos mesmos rótulos**. Assim os pares sempre existem.

E o que aconteceria sem agregar?

```promql
rate(http_requests_total{status="500"}[5m]) / rate(http_requests_total[5m])
```

```text resposta
{instance="loja-1", job="pizzaria", metodo="GET", rota="/cardapio", status="500"} => NaN
{instance="loja-1", job="pizzaria", metodo="GET", rota="/pedidos/:id", status="500"} => 1
{instance="loja-1", job="pizzaria", metodo="GET", rota="/promocoes", status="500"} => NaN
{instance="loja-1", job="pizzaria", metodo="POST", rota="/pedidos", status="500"} => 1
{instance="loja-2", job="pizzaria", metodo="GET", rota="/cardapio", status="500"} => NaN
{instance="loja-2", job="pizzaria", metodo="GET", rota="/pedidos/:id", status="500"} => NaN
{instance="loja-2", job="pizzaria", metodo="GET", rota="/promocoes", status="500"} => NaN
{instance="loja-2", job="pizzaria", metodo="POST", rota="/pedidos", status="500"} => NaN
```

Tudo 1, ou `NaN`. O par da série `status="500"` é ela mesma. Dividimos cada erro **por ele próprio**. Sem nenhuma mensagem, a conta errada parece uma pane geral.

## ignoring e on

- **`ignoring(status)`**: forme pares fingindo que `status` não existe.
- **`on(instance)`**: forme pares olhando **só** `instance`.

O disco vem do Node Exporter, e o forno vem da pizzaria. O `job` é diferente, então o par não se forma sozinho:

```promql
pizzaria_forno_ocupado and node_filesystem_avail_bytes
```

```text resposta
(vazio)
```

```promql
pizzaria_forno_ocupado and on(instance) node_filesystem_avail_bytes < 10e9
```

```text resposta
pizzaria_forno_ocupado{instance="loja-1", job="pizzaria"} => 11
```

“O forno das lojas que estão com menos de 10 GB de disco.” Só a loja 1.

## Muitos para um: group_left

Queremos o erro de cada rota como parte do total **da loja**. De um lado, várias rotas por loja. Do outro, uma linha por loja.

```promql
  sum by (instance, rota) (rate(http_requests_total{status="500"}[5m]))
/ on(instance) sum by (instance) (rate(http_requests_total[5m]))
```

```text resposta
query error: execution: multiple matches for labels: many-to-one matching must be explicit (group_left/group_right)
```

Ele se recusa: há várias candidatas do lado esquerdo para cada uma do direito. Você precisa dizer que é de propósito:

```promql
  sum by (instance, rota) (rate(http_requests_total{status="500"}[5m]))
/ on(instance) group_left
  sum by (instance) (rate(http_requests_total[5m]))
```

```text resposta
{instance="loja-1", rota="/pedidos/:id"} => 0.00374
{instance="loja-1", rota="/pedidos"} => 0.011
```

**`group_left`** quer dizer: “o lado **esquerdo** é o que tem muitos”. O resultado mantém os rótulos dele. O `group_right` é o espelho.

## Emprestar um rótulo

A métrica `pizzaria_info` vale sempre 1 e carrega a versão do programa. Multiplicar por 1 não muda o número, e o `group_left(versao)` traz o rótulo junto:

```promql
  sum by (instance) (rate(http_requests_total[5m]))
* on(instance) group_left(versao) pizzaria_info
```

```text resposta
{instance="loja-1", versao="2.4.1"} => 3.751
{instance="loja-2", versao="2.4.1"} => 2.432
```

Serve para responder “os erros começaram na versão nova?”. É por isso que existem as métricas terminadas em `_info`.

## Comparar

```promql
pizzaria_forno_ocupado / pizzaria_forno_vagas > 0.95
```

```text resposta
{instance="loja-2", job="pizzaria"} => 1
```

A comparação **filtra**: fica quem passa, com o valor original. É assim que os alertas funcionam: se sobrou alguma linha, dispara.

Para receber 0 ou 1, use `bool`:

```promql
pizzaria_forno_ocupado / pizzaria_forno_vagas > bool 0.95
```

```text resposta
{instance="loja-1", job="pizzaria"} => 0
{instance="loja-2", job="pizzaria"} => 1
```

## and, or, unless

| Operador | Fica com |
| --- | --- |
| `a and b` | séries de `a` que têm par em `b` |
| `a or b` | todas de `a`, mais as de `b` sem par |
| `a unless b` | séries de `a` **sem** par em `b` |

O `or` tem um uso clássico: trocar “vazio” por zero, em `sum(...) or vector(0)`.

> [!nao] Pôr group_left até funcionar
>
> Se o erro fala em *many-to-many*, os dois lados têm repetição, e nenhum `group_left` resolve. Falta um rótulo no `on` ou uma soma antes.

> [!atencao] Quando a conta der vazio
>
> Rode **cada lado sozinho** e compare os rótulos. O par que falta quase sempre está em um `job` diferente ou em uma porta no `instance`.
