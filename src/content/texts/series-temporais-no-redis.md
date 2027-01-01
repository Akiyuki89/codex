> [!definicao]
>
> **Série temporal** é uma sequência de **medidas com horário**: a temperatura do forno às 20h00, às 20h01, às 20h02… O Redis tem um tipo só para isso, que comprime os números e sabe **resumir por período**.

> [!analogia] O caderno do termômetro
>
> O Caio anota a temperatura do forno **a cada minuto**. Ninguém quer ler 1.440 linhas por dia. O Beto pede: "me dê **a média de cada hora**". E o caderno tem uma regra: folha com mais de um mês vai para o lixo, mas **as médias ficam**.

```animacao
termometro-do-forno-redis
```

## Criar e anotar

O horário é em **milissegundos**. Usamos números pequenos para você conseguir ler; no dia a dia, `*` usa a hora atual.

```text conversa
> TS.CREATE forno:temp RETENTION 86400000 LABELS loja centro tipo temperatura
OK
> TS.ADD forno:temp 0 300
(integer) 0
> TS.ADD forno:temp 20000 310
(integer) 20000
> TS.ADD forno:temp 40000 290
(integer) 40000
> TS.ADD forno:temp 60000 330
(integer) 60000
> TS.ADD forno:temp 80000 350
(integer) 80000
> TS.GET forno:temp
1) (integer) 80000
2) 350
```

- `RETENTION 86400000`: guarde um dia, em milissegundos. O mais velho sai sozinho.
- `LABELS`: etiquetas, para achar a série depois.

## Ler e resumir

```text conversa
> TS.RANGE forno:temp 20000 60000
1) 1) (integer) 20000
   2) 310
2) 1) (integer) 40000
   2) 290
3) 1) (integer) 60000
   2) 330
> TS.RANGE forno:temp - + AGGREGATION avg 60000
1) 1) (integer) 0
   2) 300
2) 1) (integer) 60000
   2) 340
> TS.RANGE forno:temp - + AGGREGATION max 60000
1) 1) (integer) 0
   2) 310
2) 1) (integer) 60000
   2) 350
```

`AGGREGATION avg 60000` quer dizer "a média de cada bloco de 60 segundos". Saíram dois blocos: o que começa em 0 e o que começa em 60000.

Outros resumos: `min`, `max`, `sum`, `count`, `first`, `last`, `range` (diferença entre maior e menor).

## Resumo automático

Uma **regra** mantém a média por minuto em outra série, conforme as medidas chegam:

```text conversa
> TS.CREATE forno:temp RETENTION 3600000
OK
> TS.CREATE forno:media
OK
> TS.CREATERULE forno:temp forno:media AGGREGATION avg 60000
OK
> TS.RANGE forno:media - +
1) 1) (integer) 0
   2) 310
```

O minuto só entra no resumo **depois que termina**. Por isso o bloco de 60000 ainda não aparece. A série detalhada vive uma hora; a resumida, para sempre.

## Várias séries pelas etiquetas

```text conversa
> TS.MGET SELECTED_LABELS loja FILTER tipo=temperatura
1) 1) "forno:centro"
   2) 1) 1) "loja"
         2) "centro"
   3) 1) (integer) 1000
      2) 300
2) 1) "forno:lapa"
   2) 1) 1) "loja"
         2) "lapa"
   3) 1) (integer) 1000
      2) 280
> TS.MRANGE - + FILTER tipo=temperatura GROUPBY tipo REDUCE max
1) 1) "tipo=temperatura"
   2) (empty array)
   3) 1) 1) (integer) 1000
         2) 300
```

A primeira traz o último valor de cada loja. A segunda junta tudo em uma linha, com o maior entre elas.

## Série temporal, sorted set ou stream?

| | Série temporal | Sorted set | Stream |
| --- | --- | --- | --- |
| Guarda | Horário e número | Nome e pontos | Horário e campos |
| Resumo por período | Pronto | No seu programa | No seu programa |
| Limpeza por idade | Automática | Você manda apagar | `MINID` |
| Memória por medida | Muito baixa, comprimida | Alta | Média |

> [!atencao] Dois valores no mesmo instante
>
> De fábrica, gravar de novo no mesmo horário dá erro (`DUPLICATE_POLICY` é `block`). Escolha `LAST` para o novo valer, ou `MAX`, `MIN` e `SUM`. E para meses de métricas de muitos servidores, o Prometheus costuma ser o lugar certo.
