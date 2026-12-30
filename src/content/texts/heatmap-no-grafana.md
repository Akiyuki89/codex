> [!definicao]
>
> Um **heatmap** (mapa de calor) mostra como os valores se **espalham** ao longo do tempo. O tempo corre na horizontal. Na vertical ficam as **faixas** de demora. A **cor** de cada quadradinho diz quantos pedidos caíram naquela faixa, naquele momento.

> [!analogia] O tapete gasto
>
> No corredor do hotel, o tapete está **mais gasto** onde mais gente pisou. Ninguém contou os passos, mas dá para ver o caminho principal e até um atalho que alguns usam. A média dos passos diria “bem no meio”, onde talvez **ninguém** pise.

```animacao
tapete-gasto
```

## O que a média e o percentil escondem

Imagine uma rota em que metade dos pedidos leva 50 ms, porque estava em cache, e a outra metade leva 900 ms. A **média** é 475 ms. Nenhum cliente esperou 475 ms. No mapa de calor aparecem **duas faixas** separadas, e a pergunta certa surge sozinha: “quem são os de cima?”.

## Montar com o Prometheus

Um [histograma](/conceitos/histogram-e-summary) já guarda as contagens por faixa:

```promql
sum by (le) (increase(http_request_duration_seconds_bucket{rota="/pedidos"}[$__rate_interval]))
```

1. Em **Options** da consulta, **Format: Heatmap**. Sem isso, o desenho fica errado: as faixas do Prometheus são **acumuladas**, e é essa opção que as separa.
2. **Legend**: `{{le}}`, para o eixo mostrar o limite de cada faixa.
3. Visualização **Heatmap**, com **Calculate from data: No**. Os dados já vêm em faixas.
4. Em **Y Axis**, a unidade `seconds (s)`.

O `sum by (le)` junta as lojas. Se esquecer o `le`, sobra uma linha só.

## Ler o resultado

Os pedidos da pizzaria em dois momentos da sexta-feira, contados por faixa em meia hora:

```text saída
             19h–19h30                     20h–20h30
mais de 3 s       0                             5
até 3 s           3                           227 ███████
até 1 s          76 ████                      515 ████████████████
até 500 ms      229 ████████████              320 ██████████
até 300 ms      447 ███████████████████████    207 ██████
até 100 ms       35 ██                          8
até 50 ms         1                             0
```

Às 19h, quase tudo ficava **abaixo de 500 ms**. Às 20h, a mancha **subiu e se esticou**: os rápidos continuam lá, e apareceu um grupo entre 1 e 3 segundos. Não ficou “tudo mais lento”. Uma **parte** ficou muito mais lenta.

Isso muda a investigação. Lentidão geral sugere falta de recurso. Dois grupos sugerem **duas situações**: uma loja, uma versão, um tipo de pedido. No nosso caso, é a loja 1.

## As opções que ajudam

| Opção | Para quê |
| --- | --- |
| **Scheme** | a paleta. Prefira uma cor só, do escuro ao claro |
| **Hide cells with values <=** `0` | deixa vazio o que é vazio |
| **Steps** | quantos tons. Menos tons, leitura mais fácil |
| **Show histogram (Y axis)**, no *Tooltip* | mostra a divisão ao passar o mouse |

## O desenho depende das faixas

A altura de cada quadrado é uma faixa do **seu** código. Se entre 1 e 3 segundos há uma faixa só, você não distingue 1,1 de 2,9. Para detalhe onde interessa, crie mais faixas, ou use [histogramas nativos](/conceitos/histogramas-nativos), que têm dezenas sem esforço.

## Quando usar

- **Sim**: investigar demora, tamanho de resposta, idade de mensagens em uma fila.
- **Não**: a primeira tela do plantão. Às 3h da manhã, um número com cor é mais rápido.
- **Não**: poucos dados. Com dez pedidos por minuto, vira um céu estrelado.

Uma boa dupla: a linha do p95 em cima, para saber **se** há problema, e o mapa embaixo, para entender **como** ele é.

> [!nao] Usar o arco-íris
>
> Paletas com muitas cores criam fronteiras onde não há. E parte das pessoas não distingue vermelho de verde. Uma cor, do claro ao escuro, funciona para todos.

> [!atencao] Clique no quadradinho
>
> Se a sua API grava **exemplars**, aparecem pontinhos sobre o mapa. Cada um leva ao trace de **um** pedido daquela faixa. É o caminho mais curto do “está lento” ao “por quê”.
