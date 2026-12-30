> [!definicao]
>
> **LogQL** é a linguagem de consulta do Loki. Ela parece o PromQL no começo, com os rótulos entre chaves, e depois passa as linhas por uma **fila de passos**, separados por `|`: procurar um texto, abrir os campos, filtrar, contar.

> [!analogia] O garimpo
>
> Primeiro se escolhe **o trecho do rio**. Depois a **peneira grossa** tira as pedras. Depois a **fina**. No fim, **conta-se** o que sobrou. Quem começa pela peneira fina, com o rio inteiro, não termina nunca.

```animacao
garimpo-no-rio
```

## Passo 1: escolher

```logql
{servico="pizzaria"}
```

Uma linha qualquer do que volta:

```json
{
  "hora": "22:07:45",
  "nivel": "info",
  "rota": "/pedidos",
  "status": 201,
  "ms": 781,
  "trace_id": "20d512ab313a6fe6fc331bdea17eaa54"
}
```

O log está em **JSON**, então cada pedaço tem nome. É o que torna fácil todo o resto.

## Passo 2: procurar um texto

```logql
{servico="pizzaria"} |= "banco"
```

| Sinal | Faz |
| --- | --- |
| `\|= "x"` | a linha **contém** x |
| `!= "x"` | **não** contém |
| `\|~ "x\|y"` | casa com a expressão regular |
| `!~ "x"` | não casa |

É a peneira grossa: só compara texto, e por isso é rápida.

## Passo 3: abrir os campos

`| json` lê a linha, e cada campo passa a existir. Aí se compara **número** com número:

```logql
{servico="pizzaria"} | json | rota="/pedidos" | ms > 700
```

```text saída
{"hora": "22:07:45", "nivel": "info", "rota": "/pedidos", "status": 201, "ms": 781, "trace_id": "20d512ab313a6fe6fc331bdea17eaa54"}
{"hora": "22:07:44", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 783, "motivo": "banco não respondeu", "trace_id": "09698d0125c5a455c9161fae26b2e84e"}
{"hora": "22:07:44", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 748, "motivo": "banco não respondeu", "trace_id": "2f108b75defb21a5c25aff6405707366"}
```

Para logs que não são JSON, há `| logfmt`, para o formato `chave=valor`, e `| pattern`, que você descreve:

```logql
{servico="nginx"} | pattern `<ip> - - [<_>] "<metodo> <rota> <_>" <status> <_>`
```

## Passo 4: mostrar melhor

```logql
{servico="pizzaria", nivel="erro"} | json | line_format "{{.hora}} {{.ms}}ms {{.motivo}}"
```

```text saída
22:07:44 783ms banco não respondeu
22:07:44 87ms banco não respondeu
22:07:44 748ms banco não respondeu
```

## De linhas a números

Aqui o log vira gráfico. Quantos erros nos últimos dois minutos, por motivo?

```logql
sum by (motivo) (count_over_time({servico="pizzaria", nivel="erro"} | json [2m]))
```

```text saída
{motivo="banco não respondeu"}  =>  21
```

E as linhas por rota, com `sum by (rota)`:

```text saída
{rota="/cardapio"}  =>  516
{rota="/pedidos"}  =>  167
{rota="/pedidos/:id"}  =>  217
```

Com **`unwrap`**, um campo numérico vira o valor. A demora de 95% dos pedidos, tirada só do log:

```logql
quantile_over_time(0.95, {servico="pizzaria"} | json | rota="/pedidos" | unwrap ms [2m]) by (rota)
```

```text saída
{rota="/pedidos"}  =>  784.7
```

São milissegundos, porque é o que a linha guarda.

## Métrica ou log?

Se dá para tirar o número do log, para que o Prometheus?

- A métrica custa **o mesmo** com dez ou dez milhões de pedidos. O log cresce junto.
- Contar pelo log lê **todas** as linhas de novo, a cada atualização do painel.

Use LogQL numérico para perguntas **de vez em quando**. Para o que está em painel ou alerta o dia todo, crie a métrica. O Loki tem um caminho do meio: uma **recording rule**, que conta de minuto em minuto e grava no Prometheus.

## A ordem importa

Do mais barato para o mais caro:

1. **Labels** nas chaves: escolhem os blocos.
2. **`|= "texto"`**: descarta linhas sem abri-las.
3. **`| json`**: abre só o que sobrou.
4. **Filtros por campo**.

Procurando um pedido específico, escreva o texto **antes** do parser:

```logql
{servico="pizzaria"} |= "4821" | json | pedido = 4821
```

> [!nao] Aspas e barras
>
> Use crase em vez de aspas nas expressões regulares, e não será preciso dobrar as barras: `` |~ `\d{3}ms` ``.

> [!atencao] O caminho rápido no Grafana
>
> Clique em um campo da linha aberta no Explore. O ícone de lupa acrescenta o filtro para você. É também um bom jeito de aprender a sintaxe.
