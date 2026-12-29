> [!definicao]
>
> Uma **agregação** junta muitas séries em poucas. `sum` soma, `avg` faz a média, `max` fica com a maior. O **`by`** diz por qual rótulo separar: por loja, por rota, por sabor.

> [!analogia] As moedas na mesa
>
> Um pote virado sobre a mesa. Você pode querer o **total**, ou um montinho **por valor**, ou um montinho **por país**. As moedas são as mesmas. Muda o que você decide **ignorar** ao empilhar.

```animacao
moedas-na-mesa
```

## Tudo em um número

```promql
sum(rate(http_requests_total[5m]))
```

```text resposta
{} => 6.182
```

As chaves vazias dizem: nenhum rótulo sobrou. É a soma de todas as lojas, rotas e códigos, em acessos por segundo.

## Separado por alguma coisa

```promql
sum by (rota) (rate(http_requests_total[5m]))
```

```text resposta
{rota="/cardapio"} => 1.972
{rota="/pedidos/:id"} => 3.372
{rota="/promocoes"} => 0.084
{rota="/pedidos"} => 0.754
```

O `by` pode ter vários rótulos, `by (rota, instance)`. Quanto mais rótulos, mais linhas.

Quem conhece SQL reconhece o [`GROUP BY`](/conceitos/agregacao-com-group-by). É a mesma ideia.

## by ou without

```promql
sum without (instance, status, metodo) (rate(http_requests_total[5m]))
```

```text resposta
{job="pizzaria", rota="/cardapio"} => 1.972
{job="pizzaria", rota="/pedidos/:id"} => 3.372
{job="pizzaria", rota="/promocoes"} => 0.084
{job="pizzaria", rota="/pedidos"} => 0.754
```

O mesmo resultado, com o `job` a mais. O **`without`** joga fora só o que você cita e guarda o resto.

- **`by`** em painéis: você sabe o que quer ver.
- **`without`** em regras que outros vão usar: se amanhã surgir um rótulo novo, como `cidade`, ele não some calado.

## A família

| Função | Responde |
| --- | --- |
| `sum` | quanto no total |
| `avg` | qual a média |
| `max`, `min` | qual o pior, qual o melhor |
| `count` | quantas séries existem |
| `count_values` | quantas séries têm cada valor |
| `stddev` | o quanto diferem entre si |
| `group` | quais grupos existem (sempre devolve 1) |

## A média que esconde

A parte ocupada do forno, de 0 a 1:

```promql
avg(pizzaria_forno_ocupado / pizzaria_forno_vagas)
```

```text resposta
{} => 0.958
```

```promql
max by (instance) (pizzaria_forno_ocupado / pizzaria_forno_vagas)
```

```text resposta
{instance="loja-1"} => 0.917
{instance="loja-2"} => 1
```

A média diz “quase cheio”. O máximo por loja mostra que a loja 2 **já não tem vaga**. Com vinte servidores e só um ruim, a diferença é bem maior. Para saturação, prefira o `max`.

E há a média que simplesmente mente. A média de dois percentis, ou de duas porcentagens de grupos de tamanhos diferentes, não quer dizer nada. Some primeiro as partes, e divida no fim.

## count conta séries

```promql
count(http_requests_total)
```

```text resposta
{} => 18
```

Não são acessos. São **séries**: cada combinação de loja, rota e código. Para contar acessos, `sum`.

O `count` é ótimo para perguntas como “quantos servidores estão no ar”:

```promql
count(up{job="pizzaria"} == 1)
```

```text resposta
{} => 2
```

## A ordem que importa

Rate por dentro, soma por fora:

```text
sum by (rota) ( rate( http_requests_total[5m] ) )
      3º          2º          1º
```

Leia de dentro para fora: pegue o contador, calcule a velocidade de cada série e então some. Na ordem contrária, o reinício da loja 2 viraria um pico que nunca existiu.

## Onde fica o by

Antes ou depois, tanto faz:

```promql
sum by (rota) (rate(http_requests_total[5m]))
sum(rate(http_requests_total[5m])) by (rota)
```

Prefira a primeira. Em consultas longas, você já sabe do que se trata ao bater o olho.

> [!nao] Esquecer o rótulo que você precisa depois
>
> Se somou com `by (rota)`, a loja **acabou**. Não dá para filtrar por loja do lado de fora. Filtre dentro das chaves ou inclua no `by`.

> [!atencao] Um rótulo com nome errado não reclama
>
> `sum by (rotas)` devolve uma linha só, sem rótulo. Se esperava várias e veio uma, confira a grafia.
