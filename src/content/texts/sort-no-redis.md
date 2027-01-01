> [!definicao]
>
> `SORT` devolve os itens de uma lista, set ou sorted set **em ordem**. Ele ordena **na hora em que você pede**, sem mexer no que está guardado.

> [!analogia] As comandas espalhadas na mesa
>
> As comandas estão no espeto, na ordem de chegada. O Beto quer ver "da mais barata para a mais cara". Ele **espalha cópias na mesa e arruma**, olha e guarda. O espeto continua como estava. Com dez comandas, é um instante. Com dez mil, ele passa a noite arrumando, e ninguém é atendido.

```animacao
comandas-na-mesa-redis
```

## Números e textos

```text conversa
> RPUSH contas 48 12 35
(integer) 3
> SORT contas
1) "12"
2) "35"
3) "48"
> SORT contas DESC LIMIT 0 2
1) "48"
2) "35"
> LRANGE contas 0 -1
1) "48"
2) "12"
3) "35"
> RPUSH nomes "Rosa" "Ana" "Ivo"
(integer) 3
> SORT nomes
(error) ERR One or more scores can't be converted into double
> SORT nomes ALPHA
1) "Ana"
2) "Ivo"
3) "Rosa"
```

- Sem opção, o `SORT` espera **números**. Texto dá erro.
- `ALPHA` ordena como no dicionário.
- `DESC` é do maior para o menor.
- `LIMIT 0 2`: pule zero, traga dois.

## Ordenar por um dado de outra chave

Aqui está o truque. A lista tem só os **números dos pedidos**, e o valor de cada um está em outro lugar:

```text conversa
> RPUSH pedidos 1 2 3
(integer) 3
> MSET valor:1 48 valor:2 12 valor:3 35
OK
> MSET cliente:1 "Rosa" cliente:2 "Ana" cliente:3 "Ivo"
OK
> SORT pedidos BY valor:*
1) "2"
2) "3"
3) "1"
> SORT pedidos BY valor:* GET # GET cliente:* GET valor:*
1) "2"
2) "Ana"
3) "12"
4) "3"
5) "Ivo"
6) "35"
7) "1"
8) "Rosa"
9) "48"
```

O `*` é trocado pelo item da vez: para o pedido 2, ele lê `valor:2`. `GET` diz o que trazer no lugar do número, e `#` é o próprio item.

Funciona com hash também, usando `->` para o campo:

```text conversa
> RPUSH pedidos 1 2 3
(integer) 3
> HSET pedido:1 cliente "Rosa" total 48
(integer) 2
> HSET pedido:2 cliente "Ana" total 12
(integer) 2
> HSET pedido:3 cliente "Ivo" total 35
(integer) 2
> SORT pedidos BY pedido:*->total DESC GET pedido:*->cliente
1) "Rosa"
2) "Ivo"
3) "Ana"
```

## Guardar o resultado

```text conversa
> SORT contas STORE contas:ordenadas
(integer) 3
> LRANGE contas:ordenadas 0 -1
1) "12"
2) "35"
3) "48"
> EXPIRE contas:ordenadas 60
(integer) 1
```

Guardar com prazo evita refazer a arrumação a cada pedido.

`SORT_RO` é a versão que **só lê**, sem `STORE`. Ela pode rodar em réplicas.

## SORT ou sorted set?

| | `SORT` | Sorted set |
| --- | --- | --- |
| Quando ordena | Toda vez que você pede | A cada item que entra |
| Mil leituras | Mil arrumações | Nenhuma |
| Ordem por vários critérios diferentes | Sim, troque o `BY` | Um placar para cada critério |
| Bom para | Listas pequenas, uso raro | Rankings e leituras constantes |

> [!atencao] No cluster, BY e GET têm limites
>
> O Redis Cluster espalha as chaves em várias máquinas, e o `SORT` só enxerga as do próprio nó. Padrões como `BY valor:*` são recusados lá, salvo quando as chaves estão garantidamente juntas. Para consultas assim em volume, crie um [índice de busca](/conceitos/ft-search-no-redis).
