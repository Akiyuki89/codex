> [!definicao]
>
> A **legenda** diz o que cada linha do gráfico é. Por padrão, o Grafana usa os rótulos da série, que costumam ser longos. O campo **Legend**, nas opções da consulta, escolhe **que texto** mostrar.

> [!analogia] O crachá do evento
>
> No crachá não vai o CPF, a data de nascimento e o endereço. Vai o **nome**, grande, e talvez a empresa. Tudo que está no cadastro é verdadeiro, mas quem chega perto só quer saber **como te chamar**.

```animacao
cracha-do-evento
```

## O antes

Uma consulta sem nenhum cuidado, e o que aparece embaixo do gráfico:

```promql
rate(http_requests_total{rota="/pedidos", status="201"}[5m])
```

```text saída
{instance="loja-1", job="pizzaria", metodo="POST", rota="/pedidos", status="201"}
{instance="loja-2", job="pizzaria", metodo="POST", rota="/pedidos", status="201"}
```

A única diferença entre as duas linhas está no meio do texto. No celular, ele é cortado antes de chegar lá.

## O depois

Dois passos. Primeiro, **agregue** para sobrar só o rótulo que importa. Depois, em **Options**, **Legend: Custom**, escreva `{{instance}}`:

```promql
sum by (instance) (rate(http_requests_total{rota="/pedidos", status="201"}[5m]))
```

```text saída
loja-1
loja-2
```

Dentro das chaves duplas vai o **nome do rótulo**. O que está fora é texto comum, e dá para juntar vários:

```text
{{metodo}} {{rota}}
```

```text saída
GET /cardapio
GET /pedidos/:id
GET /promocoes
POST /pedidos
```

Se o rótulo não existir, aparece vazio. A causa costuma ser um `by` que não o inclui.

## As três formas do campo Legend

- **Auto**: com um rótulo só, mostra o valor dele. Com vários, mostra todos, como na primeira saída. Sem nenhum, mostra a consulta.
- **Verbose**: o nome da métrica e todos os rótulos.
- **Custom**: o que você escrever.

## A legenda que trabalha

Em **Legend**, **Mode: Table** e, em **Values**, escolha o que calcular. Para a porcentagem de pedidos que falham:

```text saída
Nome      Last *    Mean      Max
loja-1    9.23%     1.14%     33.3%
loja-2    0%        0.132%    4.17%
```

Agora o gráfico responde “quanto está agora?” e “qual foi o pior momento?” sem ninguém passar o mouse. Dois ou três valores bastam:

| Pergunta | Valor |
| --- | --- |
| Quanto agora? | *Last \** |
| Qual o pior? | *Max* |
| Quanto no período inteiro? | *Total*, só para contagens |

Cuidado com *Mean* em porcentagens: é a média dos **pontos do desenho**, e não a dos pedidos. Uma hora vazia pesa igual a uma hora cheia.

## Onde colocar

- **Embaixo**: poucas séries, com nomes curtos.
- **À direita**, em tabela: muitas séries, em um quadro largo.
- **Escondida**: uma série só. O título já diz o que ela é.

O campo **Limit** corta a lista. Com 200 séries, uma legenda completa deixa o gráfico espremido em dois dedos de altura.

## Quando o rótulo é feio

O exporter às vezes entrega `10.0.3.17:9100`. Três caminhos, do melhor para o pior:

1. **Na origem**: ponha um nome decente com [relabeling](/conceitos/relabeling). Vale para todos os painéis e alertas.
2. **No painel**: a transformação **Rename fields by regex**.
3. **Um por um**: um *override* de **Display name**. Precisa ser refeito a cada servidor novo.

## Consistência

A mesma coisa com o **mesmo nome e a mesma cor** em todos os quadros. Se `loja-1` é verde em um e amarela no de baixo, quem lê compara errado sem perceber. Para fixar, use um override com **Color scheme: Single color**.

> [!nao] Pôr a unidade no nome
>
> `loja-1 (ms)` repete em cada linha o que o eixo já diz. A unidade é do painel.

> [!atencao] Clique na legenda
>
> Um clique mostra só aquela série. Ctrl+clique soma ou tira. Ótimo para isolar um suspeito sem mexer na consulta.
