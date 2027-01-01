> [!definicao]
>
> `TYPE` e `OBJECT` são ordens de **investigação**. Elas não mostram o valor: mostram **o que ele é**, como está guardado e quando foi usado pela última vez.

> [!analogia] O pote sem etiqueta
>
> O Beto acha um pote no fundo da prateleira. Antes de abrir, ele observa: **é vidro ou plástico?** (`TYPE`), **está cheio até onde?** (`MEMORY USAGE`), **tem poeira em cima?** (`IDLETIME`). Com três olhares, já sabe se guarda ou joga fora.

```animacao
pote-com-poeira-redis
```

## Qual é o tipo

```text conversa
> TYPE a
string
> TYPE b
list
> TYPE c
hash
> TYPE d
set
> TYPE e
zset
> TYPE f
stream
> TYPE g
ReJSON-RL
> TYPE nada
none
```

| Resposta | Comandos que funcionam nela |
| --- | --- |
| `string` | `GET`, `INCR`, `SETBIT`, `PFCOUNT`… |
| `list` | `LRANGE`, `RPUSH`… |
| `hash` | `HGETALL`, `HSET`… |
| `set` | `SMEMBERS`, `SADD`… |
| `zset` | `ZRANGE`, `GEOSEARCH`… |
| `stream` | `XRANGE`, `XREAD`… |
| `ReJSON-RL` | `JSON.GET`… |
| `none` | A chave não existe |

Bitmaps e HyperLogLog aparecem como `string`; pontos no mapa, como `zset`. Por dentro é o que eles são.

Usar o comando errado dá `WRONGTYPE`:

```text conversa
> RPUSH fila "mesa 4"
(integer) 1
> GET fila
(error) WRONGTYPE Operation against a key holding the wrong kind of value
> TYPE fila
list
> LRANGE fila 0 -1
1) "mesa 4"
```

## Há quanto tempo está parada

```text conversa
> SET mesa:4 "atum"
OK
> OBJECT IDLETIME mesa:4
(integer) 2
> GET mesa:4
"atum"
> OBJECT IDLETIME mesa:4
(integer) 0
```

Esperamos dois segundos antes de perguntar. O `GET` zerou a contagem. `TYPE`, `TTL` e `OBJECT` **não** zeram, então dá para investigar sem atrapalhar.

`TOUCH` faz o contrário: marca como usada, sem ler o valor.

## Quão popular ela é

Com a política de limpeza por frequência (LFU), o Redis guarda uma nota de uso:

```text conversa
> CONFIG SET maxmemory-policy allkeys-lfu
OK
> SET famosa x
OK
> SET esquecida x
OK
> OBJECT FREQ famosa
(integer) 27
> OBJECT FREQ esquecida
(integer) 5
```

Não é a contagem exata de acessos: a nota vai até 255 e cresce cada vez mais devagar. Sem LFU, o comando responde com erro.

## Um roteiro para chave desconhecida

```text conversa
> TYPE misterio
hash
> TTL misterio
(integer) 3600
> MEMORY USAGE misterio
(integer) 68
> OBJECT ENCODING misterio
"listpack"
> HLEN misterio
(integer) 2
```

Só depois disso leia o conteúdo. Se `HLEN` dissesse um milhão, um `HGETALL` travaria a fila.

## O servidor inteiro

```text conversa
> DBSIZE
(integer) 3
> RANDOMKEY
"b"
```

`DBSIZE` conta as chaves na hora, sem percorrer. `RANDOMKEY` sorteia uma, útil para espiar um Redis que você acabou de conhecer.

> [!atencao] IDLETIME e FREQ não andam juntos
>
> Com política LFU, `OBJECT IDLETIME` responde com erro; com as outras, é o `OBJECT FREQ` que não funciona. O Redis guarda uma informação ou a outra, no mesmo espaço.
