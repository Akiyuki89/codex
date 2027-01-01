> [!definicao]
>
> **Sorted set** (conjunto ordenado) é um conjunto sem repetição em que cada item tem uma **pontuação**, o *score*. O Redis guarda os itens **sempre em ordem** de pontuação. Os comandos começam com **Z**.

> [!analogia] O placar de ímãs
>
> Na parede há um placar com **ímãs**: o nome da pizza e quantas saíram. Quando a calabresa vende mais uma, a Ana troca o número e **empurra o ímã para o lugar certo**. Ninguém precisa ordenar no fim da noite: o placar já está em ordem o tempo todo.

```animacao
placar-de-imas-redis
```

## Criar, somar, ler

```text conversa
> ZADD vendidas 120 "calabresa" 130 "portuguesa" 40 "atum"
(integer) 3
> ZINCRBY vendidas 15 "calabresa"
"135"
> ZRANGE vendidas 0 -1 WITHSCORES
1) "atum"
2) "40"
3) "portuguesa"
4) "130"
5) "calabresa"
6) "135"
> ZRANGE vendidas 0 1 REV WITHSCORES
1) "calabresa"
2) "135"
3) "portuguesa"
4) "130"
```

- No `ZADD`, **primeiro o número, depois o nome**. Trocar a ordem é o erro mais comum.
- `ZRANGE` vai do **menor para o maior**. `REV` inverte.
- `0 1` são as duas primeiras posições.

## Perguntar sobre um item

```text conversa
> ZSCORE vendidas "atum"
"40"
> ZREVRANK vendidas "calabresa"
(integer) 0
> ZREVRANK vendidas "atum"
(integer) 2
> ZCARD vendidas
(integer) 3
> ZCOUNT vendidas 100 200
(integer) 2
```

`ZREVRANK` é a posição de cima para baixo, **contando do zero**. Zero é o primeiro lugar. `ZCOUNT` conta quantos têm entre 100 e 200 pontos.

## Ler por pontuação

Com `BYSCORE`, os dois números são pontos, e não posições:

```text conversa
> ZRANGE vendidas 100 +inf BYSCORE
1) "portuguesa"
2) "calabresa"
> ZRANGE vendidas (130 +inf BYSCORE
1) "calabresa"
> ZRANGE vendidas +inf -inf BYSCORE REV LIMIT 0 1
1) "calabresa"
```

| Escrita | Quer dizer |
| --- | --- |
| `100` | De 100, **incluindo** |
| `(130` | Acima de 130, **sem** incluir |
| `+inf`, `-inf` | Sem limite para cima ou para baixo |
| `LIMIT 0 1` | Pule zero, traga um |

## O score pode ser uma data

Use o **horário em segundos** como pontuação, e o conjunto vira uma agenda:

```text conversa
> ZADD entregas 1798800000 "pedido 1" 1798803600 "pedido 2" 1798810000 "pedido 3"
(integer) 3
> ZRANGE entregas -inf 1798805000 BYSCORE
1) "pedido 1"
2) "pedido 2"
> ZREMRANGEBYSCORE entregas -inf 1798805000
(integer) 2
> ZCARD entregas
(integer) 1
```

"O que já venceu até agora?" em uma ordem. Assim se fazem tarefas com hora marcada e limites por janela de tempo.

## Opções do ZADD

```text conversa
> ZADD recorde GT 40 "Ana"
(integer) 0
> ZSCORE recorde "Ana"
"50"
> ZADD recorde GT CH 70 "Ana"
(integer) 1
> ZADD recorde NX 99 "Ana"
(integer) 0
> ZSCORE recorde "Ana"
"70"
```

| Opção | Só grava se |
| --- | --- |
| `NX` | O item ainda **não existe** |
| `XX` | O item **já existe** |
| `GT` | A nota nova é **maior** |
| `LT` | A nota nova é **menor** |
| `CH` | (Não é condição) responde quantos **mudaram**, e não só os novos |

`GT` é perfeito para recorde: nota pior é ignorada.

## Empates

Com a mesma pontuação, a ordem é a **alfabética**. Se **todos** têm score zero, o conjunto vira uma lista alfabética, e `BYLEX` busca por letra:

```text conversa
> ZADD sabores 0 "atum" 0 "alho" 0 "bacon" 0 "abobrinha"
(integer) 4
> ZRANGE sabores "[a" "(b" BYLEX
1) "abobrinha"
2) "alho"
3) "atum"
```

É a base do autocompletar.

## Juntar placares

```text conversa
> ZUNION 2 seg ter WITHSCORES
1) "atum"
2) "5"
3) "milho"
4) "9"
5) "calabresa"
6) "17"
> ZUNIONSTORE semana 2 seg ter
(integer) 3
> ZPOPMAX semana
1) "calabresa"
2) "17"
```

Os pontos se **somam**. `ZPOPMAX` tira e devolve o primeiro lugar.

> [!nao] Números com vírgula
>
> O score é um número decimal de 64 bits. Inteiros são exatos até cerca de 9 quatrilhões; acima disso, perdem precisão. Horários em milissegundos cabem com folga.

> [!atencao] Nomes antigos
>
> Você verá `ZREVRANGE`, `ZRANGEBYSCORE` e `ZRANGEBYLEX` em tutoriais. Funcionam, mas estão marcados como ultrapassados: o `ZRANGE` com `REV`, `BYSCORE` e `BYLEX` faz tudo.
