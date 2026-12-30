> [!definicao]
>
> Uma **variável** é um nome, como `$loja`, que você escreve na consulta no lugar de um valor fixo. O Grafana mostra uma **caixa de escolha** no alto da página e troca o nome pela opção escolhida.

> [!analogia] O formulário com lacuna
>
> “Eu, ______, autorizo a saída do aluno ______.” A escola imprime **um** modelo e serve para todos. Sem as lacunas, seria preciso um papel diferente para cada família.

```animacao
formulario-com-lacuna
```

## O problema

A pizzaria tem duas lojas, e alguém fez dois dashboards iguais, um para cada. Com dez lojas seriam dez cópias. Quando um gráfico muda, é preciso mudar dez vezes, e na quarta alguém desiste.

## Criar a lista

Com o dashboard em edição, na barra lateral: **Variable** e depois **Query**.

1. **Name**: `loja`. É o que vai na consulta. Sem espaço e sem acento.
2. **Label**: `Loja`. É o que as pessoas leem.
3. **Open variable editor**, *Query type*: `Label values`. *Label*: `instance`. *Metric*: `up`, com o filtro `job = pizzaria`.

O que o Grafana guarda é isto:

```promql
label_values(up{job="pizzaria"}, instance)
```

Lê-se: “todos os valores que o rótulo `instance` tem na métrica `up` da pizzaria”. Abriu a loja 3? Ela aparece sozinha na lista.

Em **Refresh**, *On dashboard load* basta. Escolha *On time range change* se as opções mudam com o período, como nomes de pods.

## Usar na consulta

```promql
sum(rate(http_requests_total{instance=~"$loja"}[5m]))
```

Com a **loja 1** escolhida, isto é o que chega ao Prometheus, e o que o painel mostra:

```text saída
pergunta: sum(rate(http_requests_total{instance=~"loja-1"}[5m]))
resposta: 3.75 req/s
```

A lacuna sumiu. O Prometheus nem sabe que havia uma variável.

## O sinal esquecido: =~

Ligue **Multi-value** e **Include All value**, e a pessoa pode marcar várias. Com as duas lojas marcadas:

```text saída
pergunta: sum(rate(http_requests_total{instance=~"(loja-1|loja-2)"}[5m]))
resposta: 6.18 req/s
```

As opções viram `(loja-1|loja-2)`. Esse `|` quer dizer **ou**, mas só na comparação por expressão regular, a `=~`. Com o `=` simples, o Prometheus procura uma loja que se chame, letra por letra, “(loja-1|loja-2)”:

```text saída
pergunta: sum(rate(http_requests_total{instance="(loja-1|loja-2)"}[5m]))
resposta: No data
```

É a causa mais comum de “funciona com uma, some com duas”. **Use sempre `=~` com variáveis.**

## Uma variável que depende da outra

Primeiro a cidade, depois só as lojas dela:

```promql
label_values(up{cidade=~"$cidade"}, instance)
```

Quando a cidade muda, o Grafana refaz a segunda lista.

## Os outros tipos

| Tipo | Para quê |
| --- | --- |
| **Custom** | lista curta escrita à mão: `0.5,0.95,0.99` |
| **Interval** | escolher a janela: `1m,5m,1h` |
| **Data source** | mesma página para teste e produção |
| **Textbox** | a pessoa digita, como o número de um pedido |
| **Constant** | valor fixo e escondido |
| **Switch** | liga e desliga |

## As que já vêm prontas

- **`$__rate_interval`**: a janela certa para o `rate`, conforme o período e a coleta. No painel de seis horas deste exemplo, o Grafana trocou assim:

```text saída
sum(rate(http_requests_total[1m0s]))
```

- **`$__range`**: o período inteiro que está na tela. Bom para totais, com `increase(...[$__range])`.
- **`$__interval`**: a distância entre dois pontos do desenho.

## O link já vem filtrado

A escolha vai no endereço da página: `…?var-loja=loja-1`. Copie e mande no chat, e quem abrir verá **a mesma coisa**. É isso que torna possíveis os [links entre dashboards](/conceitos/links-entre-dashboards).

> [!nao] Variável com milhares de opções
>
> Uma lista de todos os clientes não carrega e ninguém acha nada nela. Use *Textbox*, ou repense: um rótulo com milhares de valores já é um problema no Prometheus.

> [!atencao] Comece com uma opção boa
>
> O valor que está escolhido quando você salva é o que todos verão primeiro. *All* costuma ser o mais útil, e também o mais pesado.
