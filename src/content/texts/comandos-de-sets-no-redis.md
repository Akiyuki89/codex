> [!definicao]
>
> Folha **completa** dos dois conjuntos. O **set** responde "está ou não está?". O **sorted set** dá uma **nota** a cada item e responde "quem está na frente?".

> [!analogia] O pote e o placar de ímãs
>
> O set é um **pote** com fichinhas de nomes: pôr o mesmo nome de novo não muda nada, e não há ordem. O sorted set é um **placar de ímãs**: cada nome tem uma **nota**, e quem muda de nota **desliza** para o lugar certo.

## Set: o dia a dia

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SADD` | Pôr itens; devolve quantos eram novos | `SADD vip rosa ivo bia` |
| `SREM` | Tirar itens | `SREM vip bia` |
| `SISMEMBER` | Perguntar se um está | `SISMEMBER vip rosa` |
| `SMISMEMBER` | Perguntar por vários | `SMISMEMBER vip rosa leo` |
| `SMEMBERS` | Ver todos | `SMEMBERS vip` |
| `SCARD` | Contar | `SCARD vip` |
| `SSCAN` | Percorrer um set grande aos poucos | `SSCAN vip 0 MATCH r* COUNT 100` |
| `SRANDMEMBER` | Sortear sem tirar | `SRANDMEMBER vip 1` |
| `SPOP` | Sortear e tirar | `SPOP vip` |
| `SMOVE` | Passar um item para outro set | `SMOVE hoje ontem caio` |

## Set: comparar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SINTER` | Quem está em **todos** | `SINTER vip hoje` |
| `SUNION` | Quem está em **algum** | `SUNION vip hoje` |
| `SDIFF` | Quem está no primeiro e em nenhum dos outros | `SDIFF vip hoje` |
| `SINTERSTORE` | Interseção, guardada em outra chave | `SINTERSTORE vieram vip hoje` |
| `SUNIONSTORE` | União, guardada | `SUNIONSTORE todos vip hoje` |
| `SDIFFSTORE` | Diferença, guardada | `SDIFFSTORE faltaram vip hoje` |
| `SINTERCARD` | Só **contar** a interseção; pode parar em um limite | `SINTERCARD 2 vip hoje LIMIT 10` |
| `SUNIONCARD` | Só contar a união (8.10) | `SUNIONCARD 2 vip hoje` |
| `SDIFFCARD` | Só contar a diferença (8.10) | `SDIFFCARD 2 vip hoje` |

Nos que terminam em `CARD`, o `2` diz quantas chaves vêm a seguir.

## Sorted set: pôr e tirar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `ZADD` | Pôr com nota, ou mudar a nota | `ZADD placar 12 duda 7 caio 9 lia 3 leo` |
| `ZINCRBY` | Somar na nota | `ZINCRBY placar 3 caio` |
| `ZREM` | Tirar itens | `ZREM placar leo` |
| `ZCARD` | Contar todos | `ZCARD placar` |
| `ZSCORE` | Ver a nota de um | `ZSCORE placar duda` |
| `ZMSCORE` | Ver a nota de vários | `ZMSCORE placar duda leo` |
| `ZRANK` | Posição, com a **menor** nota em 0 | `ZRANK placar duda WITHSCORE` |
| `ZREVRANK` | Posição, com a **maior** nota em 0 | `ZREVRANK placar duda` |
| `ZCOUNT` | Contar por faixa de nota | `ZCOUNT placar 9 +inf` |
| `ZRANDMEMBER` | Sortear sem tirar | `ZRANDMEMBER placar 1 WITHSCORES` |
| `ZSCAN` | Percorrer aos poucos | `ZSCAN placar 0 MATCH d*` |

Opções do `ZADD`:

| Opção | O que faz |
| --- | --- |
| `NX` ou `XX` | Só pôr novos, ou só mudar os que já estão |
| `GT` ou `LT` | Só mudar se a nota nova for maior, ou menor |
| `CH` | Devolver quantos **mudaram**, e não só os novos |
| `INCR` | Somar, igual ao `ZINCRBY` |

## ZRANGE: ver uma faixa

Um comando, três formas de dizer a faixa:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `ZRANGE` | Por posição, da menor nota para a maior | `ZRANGE placar 0 -1 WITHSCORES` |
| `ZRANGE … REV` | Os primeiros do placar | `ZRANGE placar 0 2 REV` |
| `ZRANGE … BYSCORE` | Por nota | `ZRANGE placar 9 (12 BYSCORE` |
| `ZRANGE … BYSCORE REV` | Por nota, da maior para a menor; as pontas se invertem | `ZRANGE placar +inf 9 BYSCORE REV LIMIT 0 10` |
| `ZRANGE … BYLEX` | Por ordem alfabética, se **todas** as notas forem iguais | `ZRANGE nomes [b (d BYLEX` |
| `ZRANGESTORE` | Guardar a faixa em outra chave | `ZRANGESTORE top3 placar 0 2 REV` |

| Na faixa | Quer dizer |
| --- | --- |
| `10` | 10, incluindo |
| `(10` | Depois do 10, sem incluir |
| `-inf` e `+inf` | Sem limite de nota |
| `[b` e `(d` | Em `BYLEX`: incluindo o b, sem incluir o d |
| `-` e `+` | Em `BYLEX`: sem limite |

## Tirar por faixa

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `ZPOPMIN` | Tirar o de menor nota | `ZPOPMIN tempos` |
| `ZPOPMAX` | Tirar o de maior nota | `ZPOPMAX tempos` |
| `ZMPOP` | Tirar do primeiro conjunto que tiver algo | `ZMPOP 2 urgente tempos MIN COUNT 1` |
| `ZREMRANGEBYRANK` | Apagar por posição | `ZREMRANGEBYRANK tempos 0 0` |
| `ZREMRANGEBYSCORE` | Apagar por nota; ótimo para limpar o que é velho | `ZREMRANGEBYSCORE tempos -inf (100` |
| `ZLEXCOUNT` | Contar por ordem alfabética | `ZLEXCOUNT nomes [b +` |
| `ZREMRANGEBYLEX` | Apagar por ordem alfabética | `ZREMRANGEBYLEX nomes [b (c` |

## Esperando chegar

O último número é o limite de espera em segundos:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `BZPOPMIN` | Esperar e tirar o de menor nota | `BZPOPMIN tempos 5` |
| `BZPOPMAX` | Esperar e tirar o de maior nota | `BZPOPMAX tempos 5` |
| `BZMPOP` | Esperar em vários; aqui o limite vem **primeiro** | `BZMPOP 5 2 urgente tempos MIN` |

## Juntar placares

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `ZUNION` | Todos, somando as notas de quem se repete | `ZUNION 2 sab dom WITHSCORES` |
| `ZINTER` | Só quem está em todos | `ZINTER 2 sab dom WITHSCORES` |
| `ZDIFF` | Quem está no primeiro e não nos outros | `ZDIFF 2 sab dom WITHSCORES` |
| `ZUNIONSTORE` | União, guardada | `ZUNIONSTORE semana 2 sab dom WEIGHTS 1 2` |
| `ZINTERSTORE` | Interseção, guardada | `ZINTERSTORE ambos 2 sab dom AGGREGATE MAX` |
| `ZDIFFSTORE` | Diferença, guardada | `ZDIFFSTORE so_sab 2 sab dom` |
| `ZINTERCARD` | Só contar a interseção | `ZINTERCARD 2 sab dom` |

`WEIGHTS` multiplica as notas de cada conjunto antes de juntar. `AGGREGATE` troca a soma por `MIN` ou `MAX`. Desde a 8.8 há também `COUNT`, que soma os pesos dos conjuntos em que o item aparece.

## Os antigos do sorted set

Todos viraram opções do `ZRANGE` na versão 6.2:

| Comando | Para que serve | Exemplo | Hoje |
| --- | --- | --- | --- |
| `ZREVRANGE` | Por posição, do maior para o menor | `ZREVRANGE placar 0 2` | `ZRANGE … REV` |
| `ZRANGEBYSCORE` | Por nota | `ZRANGEBYSCORE placar 5 20` | `ZRANGE … BYSCORE` |
| `ZREVRANGEBYSCORE` | Por nota, ao contrário | `ZREVRANGEBYSCORE placar 20 5` | `ZRANGE … BYSCORE REV` |
| `ZRANGEBYLEX` | Por letra | `ZRANGEBYLEX nomes - +` | `ZRANGE … BYLEX` |
| `ZREVRANGEBYLEX` | Por letra, ao contrário | `ZREVRANGEBYLEX nomes + -` | `ZRANGE … BYLEX REV` |

## Um placar de verdade

```text conversa
> ZINCRBY placar 6 caio
"13"
> ZRANGE placar 0 1 REV WITHSCORES
1) "caio"
2) "13"
3) "duda"
4) "12"
> ZREVRANK placar lia
(integer) 2
> ZADD placar GT CH 10 duda
(integer) 0
> SADD vip rosa ivo
(integer) 2
> SADD vip rosa
(integer) 0
```

Caio passou Duda. Lia está na posição 2, a terceira. O `GT` recusou baixar a nota de Duda. E pôr Rosa de novo no pote devolveu 0: ela já estava.

> [!atencao] Posição que começa no zero
>
> `ZREVRANK` devolve 0 para o campeão. Some 1 antes de mostrar na tela. E posição vazia (`nil`) quer dizer que o nome não está no placar, não que ele está em último.
