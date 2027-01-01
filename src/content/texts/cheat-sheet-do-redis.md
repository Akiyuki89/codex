> [!definicao]
>
> Uma **cola** com os comandos que aparecem em quase todo projeto. Cada linha tem o comando, uma frase e um exemplo. Os exemplos foram **rodados** no Redis 8.10, fora os que prendem a conexão ou pedem outro servidor. Para a lista inteira, vá às folhas por assunto, no fim da página.

> [!analogia] O papel colado no balcão
>
> Ana conhece o balcão de cor, mas deixou um **papel plastificado** ao lado do quadro: "para reservar, faça assim; para apagar, assado". Ninguém o **lê de ponta a ponta**. Quando a mão para no ar, um **olhar** resolve.

## Entrar e conferir

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `redis-cli` | Abrir a conversa | `redis-cli -h 127.0.0.1 -p 6379` |
| `PING` | Ver se responde | `PING` |
| `AUTH` | Entrar com usuário e senha | `AUTH duda senha-dela` |
| `INFO` | Ver a situação do servidor, por seção | `INFO memory` |
| `DBSIZE` | Contar as chaves | `DBSIZE` |
| `SELECT` | Trocar de banco numerado | `SELECT 0` |

## Chaves e prazos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `EXISTS` | Ver se a chave existe | `EXISTS mesa:4` |
| `TYPE` | Ver o tipo | `TYPE mesa:4` |
| `EXPIRE` | Dar prazo, em segundos | `EXPIRE mesa:4 60` |
| `TTL` | Ver quanto falta. `-1` é sem prazo, `-2` é não existe | `TTL mesa:4` |
| `PERSIST` | Tirar o prazo | `PERSIST mesa:4` |
| `SCAN` | Procurar chaves aos poucos | `SCAN 0 MATCH mesa:* COUNT 100` |
| `RENAME` | Trocar o nome | `RENAME mesa:5 mesa:6` |
| `DEL` | Apagar | `DEL mesa:6` |
| `UNLINK` | Apagar sem travar; melhor para chave grande | `UNLINK mesa:4` |

## Strings: um valor

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SET` | Gravar | `SET mesa:4 calabresa` |
| `SET … EX` | Gravar com prazo | `SET cardapio "{}" EX 300` |
| `SET … NX` | Gravar só se não existir | `SET trava:forno caio NX PX 10000` |
| `GET` | Ler | `GET mesa:4` |
| `MSET` e `MGET` | Várias de uma vez | `MSET a 1 b 2` `MGET a b` |
| `INCR` e `DECR` | Somar ou tirar 1 | `INCR visitas` `DECR visitas` |
| `INCRBY` | Somar quanto quiser | `INCRBY visitas 10` |
| `GETDEL` | Ler e apagar | `GETDEL mesa:4` |

## Hashes: uma ficha com campos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `HSET` | Gravar campos | `HSET cliente:7 nome Rosa pontos 12` |
| `HGET` | Ler um campo | `HGET cliente:7 nome` |
| `HMGET` | Ler alguns | `HMGET cliente:7 nome pontos` |
| `HGETALL` | Ler a ficha inteira | `HGETALL cliente:7` |
| `HINCRBY` | Somar em um campo | `HINCRBY cliente:7 pontos 5` |
| `HDEL` | Apagar um campo | `HDEL cliente:7 pontos` |

## Listas: uma fila

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `LPUSH` e `RPUSH` | Pôr no começo ou no fim | `LPUSH fila b` `RPUSH fila c d` |
| `LPOP` e `RPOP` | Tirar do começo ou do fim | `LPOP fila` `RPOP fila` |
| `BLPOP` | Esperar até ter algo, com limite em segundos | `BLPOP fila 5` |
| `LRANGE` | Ver um trecho; `0 -1` é tudo | `LRANGE fila 0 -1` |
| `LLEN` | Contar | `LLEN fila` |
| `LTRIM` | Guardar só um trecho | `LTRIM fila 0 99` |

## Sets: sem repetição

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SADD` | Pôr | `SADD vip rosa ivo` |
| `SISMEMBER` | Perguntar se está | `SISMEMBER vip rosa` |
| `SMEMBERS` | Ver todos | `SMEMBERS vip` |
| `SREM` | Tirar | `SREM vip ivo` |
| `SCARD` | Contar | `SCARD vip` |
| `SINTER` | O que há em comum | `SINTER vip hoje` |

## Sorted sets: um placar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `ZADD` | Pôr com uma nota | `ZADD placar 12 duda 7 caio` |
| `ZINCRBY` | Somar na nota | `ZINCRBY placar 3 caio` |
| `ZRANGE … REV` | Ver do maior para o menor | `ZRANGE placar 0 2 REV WITHSCORES` |
| `ZRANGE … BYSCORE` | Ver por faixa de nota | `ZRANGE placar 5 20 BYSCORE` |
| `ZREVRANK` | Ver a posição, com o maior em 0 | `ZREVRANK placar duda` |
| `ZSCORE` | Ver a nota | `ZSCORE placar duda` |
| `ZREM` | Tirar | `ZREM placar caio` |

## Streams e avisos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `XADD` | Acrescentar um registro | `XADD pedidos MAXLEN ~ 1000 * mesa 4` |
| `XGROUP CREATE` | Criar um grupo de trabalho | `XGROUP CREATE pedidos cozinha 0` |
| `XREADGROUP` | Pegar trabalho para alguém | `XREADGROUP GROUP cozinha caio COUNT 1 STREAMS pedidos >` |
| `XACK` | Confirmar que terminou | `XACK pedidos cozinha 1-0` |
| `PUBLISH` | Mandar um aviso ao vivo | `PUBLISH cozinha "saiu a 4"` |
| `SUBSCRIBE` | Escutar os avisos | `SUBSCRIBE cozinha` |

## JSON, busca e lugar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `JSON.SET` | Gravar um documento | `JSON.SET pizza:1 $ '{"nome":"atum","preco":40}'` |
| `JSON.GET` | Ler uma parte | `JSON.GET pizza:1 $.preco` |
| `FT.CREATE` | Criar um índice de busca | `FT.CREATE idx ON JSON PREFIX 1 pizza: SCHEMA $.nome AS nome TEXT` |
| `FT.SEARCH` | Buscar | `FT.SEARCH idx "@nome:atum"` |
| `GEOADD` | Guardar longitude e latitude | `GEOADD mapa -46.63 -23.55 loja` |
| `GEOSEARCH` | O que há por perto | `GEOSEARCH mapa FROMMEMBER loja BYRADIUS 3 km` |

## Juntar passos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `MULTI` e `EXEC` | Abrir e rodar um bloco | `MULTI` `INCR a` `EXEC` |
| `WATCH` | Cancelar o bloco se a chave mudar | `WATCH estoque` |
| `EVAL` | Rodar um script em Lua | `EVAL "return redis.call('GET', KEYS[1])" 1 a` |

## Cuidar do servidor

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CONFIG GET` | Ver uma opção | `CONFIG GET maxmemory` |
| `CONFIG SET` | Mudar com ele ligado | `CONFIG SET maxmemory-policy allkeys-lru` |
| `SLOWLOG GET` | Ver o que demorou | `SLOWLOG GET 10` |
| `MEMORY USAGE` | Ver quanto uma chave ocupa | `MEMORY USAGE placar` |
| `CLIENT LIST` | Ver quem está ligado | `CLIENT LIST` |
| `BGSAVE` | Gravar a foto em disco, sem parar | `BGSAVE` |
| `ACL SETUSER` | Criar ou mudar um usuário | `ACL SETUSER lia on >segredo ~mesa:* +get` |

## Longe da produção

| Comando | Por quê | No lugar |
| --- | --- | --- |
| `KEYS *` | Percorre tudo e trava os outros | `SCAN` |
| `FLUSHALL` | Apaga **tudo**, de todos os bancos | `UNLINK` no que precisa sair |
| `MONITOR` | Pesa e mostra dados de todo mundo | `SLOWLOG`, `INFO commandstats` |
| `HGETALL` em ficha enorme | Devolve tudo de uma vez | `HSCAN` ou `HMGET` |

## Qual tipo usar

```ramos
O que você vai guardar?
Um valor, um texto, um contador -> string
Um objeto com campos -> hash
Um objeto com partes dentro de partes -> JSON
Uma fila em ordem de chegada -> list
Quem está dentro, sem repetir -> set
Um placar, ou algo ordenado por hora -> sorted set
Trabalho que não pode se perder -> stream
```

## As folhas completas

| Assunto | Folha |
| --- | --- |
| Chaves e prazos | [Comandos de chaves](/conceitos/comandos-de-chaves-no-redis) |
| Strings, bits, contagem aproximada | [Strings e bits](/conceitos/comandos-de-strings-e-bits-no-redis) |
| Hashes, listas e arrays | [Hashes e listas](/conceitos/comandos-de-hashes-e-listas-no-redis) |
| Sets e sorted sets | [Conjuntos](/conceitos/comandos-de-sets-no-redis) |
| Streams e Pub/Sub | [Streams](/conceitos/comandos-de-streams-no-redis) |
| Geo, JSON, busca, séries, vetores | [Busca e documentos](/conceitos/comandos-de-geo-json-e-busca-no-redis) |
| Transações e scripts | [Transações](/conceitos/comandos-de-transacoes-no-redis) |
| Servidor, clientes, segurança | [Servidor](/conceitos/comandos-de-servidor-no-redis) |
| Réplica, Sentinel, cluster | [Cluster](/conceitos/comandos-de-cluster-no-redis) |
| Opções do `redis-cli` | [redis-cli](/conceitos/redis-cli-opcoes) |
| O que cada erro quer dizer | [Erros](/conceitos/erros-do-redis) |

> [!atencao] Colar sem ler o nome da chave
>
> Os exemplos usam chaves inventadas, como `mesa:4`. Troque pelo nome da sua **antes** de apertar Enter, principalmente nos que apagam.
