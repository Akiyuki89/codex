> [!definicao]
>
> **Filtrar por labels** é dizer, entre chaves, quais séries você quer. Uma métrica como `http_requests_total` tem dezenas de séries. O filtro escolhe só as da loja 1, ou só as que deram erro.

> [!analogia] O filtro do site de compras
>
> Você marca “tamanho 40”, “cor preta” e a lista encolhe. Cada marca **reduz** o que sobrou. E, se pedir “tamanho 40” em uma loja que escreve “T40”, a lista fica **vazia**, sem nenhum aviso de erro.

```animacao
filtro-do-site-de-compras
```

## Igual

```promql
http_requests_total{rota="/pedidos", instance="loja-1"}
```

```text resposta
http_requests_total{instance="loja-1", job="pizzaria", metodo="POST", rota="/pedidos", status="201"} => 28699
http_requests_total{instance="loja-1", job="pizzaria", metodo="POST", rota="/pedidos", status="500"} => 145
```

A vírgula quer dizer **e**. As aspas são obrigatórias, mesmo quando o valor é um número: `status="500"`.

## Os quatro sinais

| Sinal | Quer dizer | Exemplo |
| --- | --- | --- |
| `=` | igual | `status="200"` |
| `!=` | diferente | `status!="200"` |
| `=~` | casa com o padrão | `status=~"5.."` |
| `!~` | não casa com o padrão | `rota!~"/saude\|/metrics"` |

O padrão é uma [expressão regular](/conceitos/expressoes-regulares-para-seguranca). Três peças bastam para quase tudo:

- `.` é **qualquer caractere**. `5..` pega 500, 502, 503.
- `.*` é **qualquer coisa**, inclusive nada.
- A barra em pé é **ou**: `calabresa|atum`.

```promql
sum by (status) (http_requests_total{status=~"4..|5.."})
```

```text resposta
{status="500"} => 232
{status="404"} => 1237
```

## O padrão casa com o valor inteiro

Esta é a surpresa de quem já conhece expressões regulares. Queremos todas as rotas de pedidos:

```promql
count by (rota) (http_requests_total{rota=~"/pedidos"})
```

```text resposta
{rota="/pedidos"} => 4
```

Faltou `/pedidos/:id`. O Prometheus exige que o padrão cubra o texto **do começo ao fim**. Para “começa com”, escreva o resto:

```promql
count by (rota) (http_requests_total{rota=~"/pedidos.*"})
```

```text resposta
{rota="/pedidos/:id"} => 6
{rota="/pedidos"} => 4
```

## O filtro que devolve nada

```promql
http_requests_total{status="5xx"}
```

```text resposta
(vazio)
```

Não houve erro. O Prometheus procurou séries com aquele valor exato, não achou nenhuma e respondeu com a verdade: uma lista vazia. **Em um alerta, isso é perigoso.** Uma regra com o filtro errado nunca dispara e parece saudável.

Antes de confiar em um filtro, veja que valores existem:

```promql
count by (status) (http_requests_total)
```

```text resposta
{status="200"} => 6
{status="500"} => 8
{status="404"} => 2
{status="201"} => 2
```

Ou pela linha de comando:

```bash
promtool query labels http://localhost:9090 rota
```

```text saída
/cardapio
/pedidos
/pedidos/:id
/promocoes
```

## Rótulo que não existe

Para o Prometheus, um rótulo ausente é igual a um rótulo **vazio**.

```promql
{__name__=~".+", rota=""}
```

Isso traz todas as séries que **não têm** o rótulo `rota`. O jeito mais comum de usar:

- `team!=""`: só quem **tem** o rótulo.
- `team=""`: só quem **esqueceu** de pôr. Ótimo para achar métricas sem dono.

## O nome também é um rótulo

O nome da métrica mora no rótulo `__name__`. Por isso dá para listar tudo que começa com um prefixo:

```promql
count by (__name__) ({__name__=~"pizzaria_.*"})
```

```text resposta
pizzaria_forno_ocupado => 2
pizzaria_forno_vagas => 2
pizzaria_info => 2
pizzaria_pizzas_total => 12
```

É útil para explorar. Em um painel, prefira o nome exato, que é muito mais rápido.

## Filtre antes de calcular

O filtro fica **dentro** das chaves, colado na métrica. O Prometheus usa um índice e só abre as séries escolhidas.

> [!nao] Usar =~ onde bastava =
>
> `job=~"pizzaria"` funciona, mas o igual simples é mais claro e mais rápido. Deixe o til para quando houver um padrão de verdade.

> [!atencao] A barra invertida precisa ser dobrada
>
> Dentro das aspas, para casar um ponto de verdade escreva `10\\.0\\..*`. Se preferir não dobrar, use crase no lugar das aspas.
