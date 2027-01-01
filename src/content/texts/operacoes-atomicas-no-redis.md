> [!definicao]
>
> Uma operação é **atômica** quando acontece **de uma vez só**. Para quem olha de fora, ou ela ainda não aconteceu, ou já terminou. Não existe "no meio". No Redis, **cada comando** é atômico, porque eles são executados um por vez.

> [!analogia] A última pizza de camarão
>
> Resta **uma** pizza. A Ana olha o quadro: "1". O Caio também olha: "1". Cada um vende para um cliente, e cada um escreve "0". Duas vendas, uma pizza. Ninguém errou a conta; erraram em **olhar e escrever em momentos separados**. Se a ordem fosse "**tire uma e me diga quantas sobraram**", o segundo saberia na hora que acabou.

```animacao
ultima-de-camarao-redis
```

## O erro acontecendo

Dois terminais, **Ana** e **Caio**, no mesmo Redis. Eles leem, pensam e gravam:

```text conversa
Ana> GET estoque:camarao
"10"
Caio> GET estoque:camarao
"10"
Ana> SET estoque:camarao 9
OK
Caio> SET estoque:camarao 9
OK
Ana> GET estoque:camarao
"9"
```

Venderam duas pizzas, e o estoque caiu **uma**. Isso se chama **condição de corrida**: o resultado depende de quem chega primeiro.

## O mesmo, com um comando só

`DECR` tira um e devolve quanto ficou. É uma ordem só, sem espaço no meio:

```text conversa
Ana> DECR estoque:camarao
(integer) 9
Caio> DECR estoque:camarao
(integer) 8
Ana> GET estoque:camarao
"8"
```

Agora a conta fecha: 8.

## Comandos que leem e mudam juntos

| Você quer | Em vez de | Use |
| --- | --- | --- |
| Somar | `GET` e `SET` | `INCR`, `INCRBY` |
| Gravar só se não existir | `EXISTS` e `SET` | `SET … NX` |
| Ler e apagar | `GET` e `DEL` | `GETDEL` |
| Pegar o primeiro da fila | `LINDEX` e `LREM` | `LPOP` |
| Passar de uma fila a outra | `LPOP` e `RPUSH` | `LMOVE` |
| Somar pontos no ranking | `ZSCORE` e `ZADD` | `ZINCRBY` |

## Quando um comando não basta

"Só venda se houver estoque, e anote a venda." São duas chaves e uma decisão. As saídas:

- **`SET`/`INCR` com opções:** muitas decisões simples já cabem em um comando.
- **`MULTI` e `EXEC`:** um pacote de comandos executado sem ninguém no meio.
- **Scripts Lua e funções:** um pequeno programa que roda dentro do Redis.

Um exemplo do último caso:

```text conversa
> SET estoque:camarao 1
OK
> EVAL "if tonumber(redis.call('GET',KEYS[1])) > 0 then return redis.call('DECR',KEYS[1]) else return 'acabou' end" 1 estoque:camarao
(integer) 0
> EVAL "if tonumber(redis.call('GET',KEYS[1])) > 0 then return redis.call('DECR',KEYS[1]) else return 'acabou' end" 1 estoque:camarao
"acabou"
```

Na primeira vez, vendeu e sobrou zero. Na segunda, recusou.

> [!atencao] Atômico vale para um comando
>
> Dois comandos seguidos do **mesmo programa** não são atômicos juntos. Entre um e outro, o Redis pode atender outra pessoa. Foi isso que aconteceu com a Ana e o Caio.
