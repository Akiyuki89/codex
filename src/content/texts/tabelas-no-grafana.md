> [!definicao]
>
> O painel **Table** mostra os dados em **linhas e colunas**. Cada linha é uma coisa, como uma loja ou um servidor. Cada coluna é uma medida dela. É o melhor desenho para **procurar** e **comparar** valores exatos.

> [!analogia] A tabela do campeonato
>
> Ninguém faz um gráfico de linhas da classificação. Faz-se uma **tabela**: um time por linha, e pontos, vitórias e saldo em colunas. Você acha o seu time, vê a posição e compara com o de cima. E ela já vem **ordenada**.

```animacao
tabela-do-campeonato
```

## O que o Prometheus manda

A consulta mais simples:

```promql
node_filesystem_avail_bytes
```

O painel, sem nenhum ajuste:

```text saída
               __name__                      instance   job        mountpoint   Value
20:30:00.000   node_filesystem_avail_bytes   loja-1     maquinas   /            6528387159
20:30:00.000   node_filesystem_avail_bytes   loja-2     maquinas   /            62275364596
```

Está tudo ali, e quase nada ajuda. A hora se repete, o nome da métrica não interessa, e o número tem dez algarismos.

## Duas opções na consulta

Embaixo da consulta, em **Options**:

- **Format: Table**. Cada rótulo vira uma coluna.
- **Type: Instant**. Só o valor de agora. Com *Range*, você recebe uma linha para **cada momento**: centenas delas.

## A tabela que a Sol queria

Uma linha por loja, com as quatro coisas que ela olha:

```text saída
Loja     Acessos      Pedidos falhando   Forno   Disco livre
loja-1   3.75 req/s   9.2%               92%     6.53 GB
loja-2   2.43 req/s   0.0%               100%    62.3 GB
```

Na hora se vê que a loja 1 está falhando **e** com pouco disco. Ela saiu de quatro consultas, uma para cada coluna, e de dois passos em **Transformations**:

1. **Join by field**, pelo campo `instance`: junta as quatro em uma tabela só.
2. **Organize fields by name**: esconde as colunas de hora e troca os nomes.

O artigo sobre [transformações](/conceitos/transformacoes-no-grafana) mostra cada passo.

## Uma regra por coluna

Acessos, porcentagem e bytes estão na mesma tabela, e cada um tem a sua unidade. A opção geral vale para todas. Para mudar **uma**, use **Add field override**, no fim das opções:

1. *Fields with name*: escolha `Disco livre`.
2. *Add override property*: `Unit`, `bytes`.

O override serve para qualquer coisa: cor, largura, casas decimais, tipo de célula.

## Células que falam

Em **Cell type** o texto pode virar outra coisa:

| Tipo | Bom para |
| --- | --- |
| *Colored text*, *Colored background* | chamar atenção para o que passou do limite |
| *Gauge* | uma barrinha com o tamanho, ótima para porcentagens |
| *Sparkline* | um gráfico minúsculo da tendência |
| *Data links* | clicar na loja e abrir o dashboard dela |

Pinte **uma** coluna, a que decide se há problema. Com todas coloridas, volta-se a não ver nada.

## Ordem e busca

Clicar no título da coluna ordena. Para já abrir ordenada pela pior, use a transformação **Sort by**. **Column filter** põe um funil em cada título, útil em tabelas longas.

## Quando a tabela é a escolha errada

- Para ver **quando** algo mudou: linha.
- Para um número só: Stat.
- Mais de umas 30 linhas: ninguém lê. Use `topk` para trazer só as piores.

> [!nao] Tabela com atualização de 5 segundos
>
> As linhas trocam de lugar enquanto a pessoa lê. Para tabelas ordenadas por valor, um minuto é bem melhor.

> [!atencao] Exportar
>
> No menu do painel, **Inspect**, **Data**, há um botão que baixa em CSV, com as transformações já aplicadas.
