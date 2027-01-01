> [!definicao]
>
> **Expirar** é vencer. Com `EXPIRE` você dá a uma chave um **prazo de validade**; quando ele acaba, a chave **some sozinha**. `TTL` (*time to live*, tempo de vida) diz quantos segundos faltam.

> [!analogia] O cronômetro grudado no bilhete
>
> Alguns bilhetes do quadro têm um **cronômetro** grudado: "promoção até daqui a 10 minutos". Quando apita, o bilhete cai sozinho, e ninguém precisa lembrar. O Beto pode **espiar** quanto falta, **dar mais tempo** ou **arrancar o cronômetro**, e aí o bilhete fica para sempre.

```animacao
cronometro-no-bilhete-redis
```

## Pôr, ver e tirar

```text conversa
> SET promo "10%"
OK
> TTL promo
(integer) -1
> EXPIRE promo 600
(integer) 1
> TTL promo
(integer) 600
> PERSIST promo
(integer) 1
> TTL promo
(integer) -1
> TTL nao-existe
(integer) -2
```

| `TTL` responde | Quer dizer |
| --- | --- |
| Um número positivo | Faltam tantos segundos |
| `-1` | Existe, **sem prazo** |
| `-2` | **Não existe** (ou já venceu) |

## Ver acontecer

```text conversa
> SET promo "10%" EX 1
OK
> GET promo
"10%"
> GET promo
(nil)
> TTL promo
(integer) -2
```

Entre os dois `GET`, esperamos pouco mais de um segundo.

## Duração ou horário marcado

| Comando | Você diz | Unidade |
| --- | --- | --- |
| `EXPIRE` | Daqui a quanto tempo | Segundos |
| `PEXPIRE` | Daqui a quanto tempo | Milissegundos |
| `EXPIREAT` | Em que momento | Segundos desde 1970 |
| `PEXPIREAT` | Em que momento | Milissegundos desde 1970 |

O "momento" é contado em segundos desde 1º de janeiro de 1970, como quase todo computador faz. Uma promoção que acaba à meia-noite:

```text conversa
> SET promo "10%"
OK
> EXPIREAT promo 1893456000
(integer) 1
> EXPIRETIME promo
(integer) 1893456000
```

`EXPIRETIME` mostra o momento em que a chave vence. Esse número é o começo de 2030.

## Mudar só em certos casos

```text conversa
> SET sessao "Rosa" EX 100
OK
> EXPIRE sessao 50 GT
(integer) 0
> EXPIRE sessao 300 GT
(integer) 1
> EXPIRE sessao 999 NX
(integer) 0
> TTL sessao
(integer) 300
```

| Opção | Só muda se |
| --- | --- |
| `NX` | A chave **não tem** prazo |
| `XX` | A chave **já tem** prazo |
| `GT` | O prazo novo é **maior** que o atual |
| `LT` | O prazo novo é **menor** |

`GT` evita encurtar por engano. `NX` é perfeito para contadores: o prazo entra só na primeira vez.

## O que mexe no prazo

```text conversa
> SET n 1 EX 100
OK
> INCR n
(integer) 2
> TTL n
(integer) 100
> SET n 5
OK
> TTL n
(integer) -1
```

| Ação | O prazo |
| --- | --- |
| `INCR`, `APPEND`, `HSET`, `LPUSH`… | Continua |
| `SET` sem `KEEPTTL` | **Some** |
| `RENAME` | Vai junto |
| `COPY` | É copiado |
| `GETEX … EX 60` | Lê e renova |
| `DEL` e criar de novo | Começa sem prazo |

## Renovar a cada uso

Uma sessão que vence depois de 30 minutos **parada** é renovada a cada visita:

```text conversa
> SET sessao:abc "Rosa" EX 1800
OK
> GETEX sessao:abc EX 1800
"Rosa"
> TTL sessao:abc
(integer) 1800
```

> [!atencao] Prazo negativo ou zero apaga
>
> `EXPIRE chave 0`, ou com um horário que já passou, **remove a chave na hora**. Se o cálculo do prazo no seu programa der errado e virar negativo, o dado some sem aviso. Confira a conta antes de mandar.
