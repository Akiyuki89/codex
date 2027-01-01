> [!definicao]
>
> **Lista** é uma sequência de itens **na ordem em que entraram**. Você mexe pelas pontas: a **esquerda** (L, de *left*), que é o começo, e a **direita** (R, de *right*), que é o fim.

> [!analogia] O espeto de comandas
>
> Ao lado do forno há um **espeto deitado**, com as duas pontas abertas. O balcão espeta os pedidos novos pela **direita**. O Caio tira pela **esquerda**, na ordem em que chegaram. Se um pedido é urgente, a Ana o espeta pela esquerda, e ele sai primeiro.

```animacao
espeto-de-comandas-redis
```

## Uma fila

Primeiro a entrar, primeiro a sair:

```text conversa
> RPUSH forno "mesa 4" "mesa 7" "mesa 9"
(integer) 3
> LRANGE forno 0 -1
1) "mesa 4"
2) "mesa 7"
3) "mesa 9"
> LPOP forno
"mesa 4"
> LLEN forno
(integer) 2
> LPUSH forno "mesa 2 (urgente)"
(integer) 3
> LRANGE forno 0 -1
1) "mesa 2 (urgente)"
2) "mesa 7"
3) "mesa 9"
```

`LRANGE forno 0 -1` quer dizer "do primeiro ao último". As posições começam em zero, e -1 é a última.

| Você quer | Entra por | Sai por |
| --- | --- | --- |
| **Fila**: o mais antigo primeiro | `RPUSH` | `LPOP` |
| **Pilha**: o mais novo primeiro | `LPUSH` | `LPOP` |

## Esperar sem perguntar toda hora

O Caio poderia perguntar "tem pedido?" a cada segundo. É cansativo. Com `BLPOP` (*blocking*, que espera), ele **dorme** até chegar um:

```text conversa
Caio> BLPOP forno 5
(esperando…)
Ana> RPUSH forno "mesa 4"
(integer) 1
(Caio recebe)
1) "forno"
2) "mesa 4"
```

O `5` é o máximo de segundos de espera. Com `0`, espera para sempre. Se ninguém mandar nada, volta `(nil)`.

Uma conexão esperando não atende mais nada, então reserve uma só para isso.

## Guardar só os últimos

As cinco últimas vendas, para mostrar na tela:

```text conversa
> EVAL "for i=1,20 do redis.call('LPUSH','ultimas','venda '..i) redis.call('LTRIM','ultimas',0,4) end return 1" 0
(integer) 1
> LRANGE ultimas 0 -1
1) "venda 20"
2) "venda 19"
3) "venda 18"
4) "venda 17"
5) "venda 16"
```

`LTRIM ultimas 0 4` corta tudo que passa da quinta posição. Entre com `LPUSH` e corte em seguida: a lista nunca cresce.

## Mexer no meio

Dá, mas é mais lento: o Redis caminha item por item até achar.

```text conversa
> RPUSH sabores "calabresa" "atum" "calabresa" "milho"
(integer) 4
> LINDEX sabores 1
"atum"
> LSET sabores 1 "frango"
OK
> LINSERT sabores BEFORE "milho" "bacon"
(integer) 5
> LREM sabores 1 "calabresa"
(integer) 1
> LPOS sabores "milho"
(integer) 3
> LRANGE sabores 0 -1
1) "frango"
2) "calabresa"
3) "bacon"
4) "milho"
```

`LREM sabores 1 "calabresa"` apagou **uma** ocorrência a partir do começo. Com `0`, apaga todas; com número negativo, conta a partir do fim.

## Vários de uma vez

```text conversa
> LPOP forno 2
1) "a"
2) "b"
> RPUSH espera x
(integer) 1
> LMPOP 2 vazia forno LEFT COUNT 2
1) "forno"
2) 1) "c"
   2) "d"
```

`LMPOP` olha várias listas e tira da **primeira que tiver algo**.

## Custo de cada ordem

| Ordem | Custo |
| --- | --- |
| `LPUSH`, `RPUSH`, `LPOP`, `RPOP`, `LLEN` | Fixo, mesmo com um milhão de itens |
| `LINDEX`, `LINSERT`, `LREM`, `LPOS` | Cresce com a distância até o item |
| `LRANGE 0 -1` | Cresce com a lista inteira |

> [!atencao] Quem tira, tira de verdade
>
> Com `LPOP`, o pedido sai da lista **antes** de ser feito. Se o programa cair no meio, o pedido se perde. Para trabalho que não pode sumir, veja a fila com `LMOVE` ou os [streams](/conceitos/streams-no-redis).
