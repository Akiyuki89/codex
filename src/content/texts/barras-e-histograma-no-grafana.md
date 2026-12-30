> [!definicao]
>
> **Barras** servem para comparar **tamanhos**. O Grafana tem três painéis: **Bar gauge**, para o valor atual de cada coisa; **Bar chart**, para categorias lado a lado; e **Histogram**, para ver como muitos valores se **distribuem**.

> [!analogia] A fila por altura
>
> Peça à turma que se organize de dois jeitos. **Um do lado do outro**, dá para ver quem é mais alto: são barras de comparação. **Em montinhos** de “até 1,50”, “até 1,60”, “até 1,70”, dá para ver **como é a turma**: isso é um histograma. As pessoas são as mesmas. A pergunta mudou.

```animacao
fila-por-altura
```

## Bar gauge: quem está maior agora

```promql
sort_desc(sum by (sabor) (increase(pizzaria_pizzas_total[1h])))
```

```text saída
calabresa       ██████████████████████████████ 761
margherita      ████████████████████           502
quatro-queijos  ████████████████               410
portuguesa      ██████████████                 363
frango          ██████████                     263
atum            ██████                         151
```

É o painel certo para um ranking curto. Três ajustes:

- **Orientation: Horizontal**. Nomes longos cabem ao lado, sem virar a cabeça.
- **Type: Instant** na consulta. É um retrato, e não um filme.
- **Display mode: Basic** ou *Gradient*. O *Retro LCD* é divertido e cansa.

A cor padrão vem dos limites, então o campeão de vendas pode aparecer em **vermelho**, como se vender bem fosse um problema. Em *Color scheme*, escolha uma cor única.

## Bar chart: categorias lado a lado

Quando cada item tem **duas ou mais** medidas, ou quando a categoria é um texto que veio de um banco de dados:

- Vendas de cada sabor, loja 1 e loja 2, em pares de barras.
- Pedidos por dia da semana.

Ele precisa de uma **tabela**: uma coluna de texto para os nomes e uma ou mais de números. Com o Prometheus, use *Format: Table*, *Type: Instant* e uma transformação que organize as colunas.

Para barras **ao longo do tempo**, como pedidos por hora, não é este. Use o **Time series** com *Style: Bars*.

## Histogram: como os valores se distribuem

A pergunta muda: “durante a noite, **quantas vezes** o forno esteve em cada ocupação?”.

```promql
pizzaria_forno_ocupado{instance="loja-1"}
```

O painel pega todos os valores do período e os separa em faixas. Contando com o PromQL, das 17h30 às 20h30, uma leitura por minuto:

```text saída
0 a 2       ██████████████████████████  52
3 a 5       ████████████████████  40
6 a 8       █████████████  26
9 a 11      ████████████████████  40
cheio (12)  ███████████  22
```

Isso diz o que a linha do tempo não diz: **quanto tempo** o forno passou cheio.

Não confunda com o **tipo** Histogram do Prometheus, que já vem dividido em faixas. Para aquele, use o [Heatmap](/conceitos/heatmap-no-grafana) ou o percentil.

## Barras começam em zero

Em uma linha, o olho segue a **inclinação**. Em uma barra, compara o **comprimento**. Se o eixo começa em 500, uma barra de 510 e outra de 520 parecem ter o dobro de diferença. Fixe **Min** em 0.

## E o gráfico de pizza?

O Grafana tem um, o **Pie chart**. Duas ou três fatias bem diferentes, ele aguenta. Com seis, tente dizer qual é maior, a de portuguesa ou a de quatro-queijos. Em barras, a resposta é imediata.

A Nina pediu um gráfico de pizza por motivos óbvios. Ficou na parede da pizzaria, e não no painel do plantão.

> [!nao] Barras demais
>
> Quarenta barras são uma tabela disfarçada. Use `topk(10, …)` e some o resto em “outros”.

> [!atencao] Ordem é informação
>
> Ranking se lê do maior para o menor. Dias da semana se leem de segunda a domingo, e nunca por valor.
