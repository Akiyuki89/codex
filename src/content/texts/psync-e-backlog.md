> [!definicao]
>
> Uma réplica perdeu a conexão por dez segundos. Precisa copiar **tudo de novo**? Não, se o principal ainda lembrar do que foi dito nesses dez segundos. Essa lembrança é o **backlog**, e o pedido "me dê só o que faltou" é o **PSYNC**.

> [!analogia] O ajudante que foi ao banheiro
>
> O ajudante que copia o quadro saiu por um minuto. Ao lado da Ana há uma **fita com as últimas 50 mudanças**. Ele volta e diz: "**parei na mudança 812**". A fita vai da 790 à 840: a Ana lê da 813 em diante, e pronto. Se ele tivesse sumido por uma hora, a fita começaria na 2.000. Aí não tem jeito: **copia o quadro inteiro**.

```animacao
fita-das-mudancas-redis
```

## Vendo o caso bom

Derrubamos só a **conexão** da réplica, escrevemos e olhamos o que ela registrou:

```bash
redis-cli -p 6380 CLIENT KILL TYPE replica
redis-cli -p 6380 SET mesa:4 calabresa
sleep 1.5
grep -oE '(Trying a partial|Successful partial|Full resync).*' no6381/log | cut -d'(' -f1 | tail -2
redis-cli -p 6381 GET mesa:4
```

```text saída
1
OK
Trying a partial resynchronization 
Successful partial resynchronization with master.
calabresa
```

"Successful partial": ela pediu, e recebeu só a diferença.

## Vendo o caso ruim

Agora a réplica fica desligada enquanto passam 5 MB de escritas, mais do que cabe no backlog de 1 MB:

```bash
redis-cli -p 6381 REPLICAOF 127.0.0.1 1 > /dev/null
redis-cli -p 6380 EVAL "for i = 1, 50 do redis.call('SET', 'grande:' .. i, string.rep('x', 100000)) end" 0
redis-cli -p 6381 REPLICAOF 127.0.0.1 6380
sleep 2
redis-cli -p 6380 INFO stats | grep '^sync_'
```

```text saída

OK
sync_full:2
sync_partial_ok:1
sync_partial_err:2
```

(Mandamos a réplica seguir um endereço que não existe só para deixá-la sozinha.)

| Contador | Quer dizer |
| --- | --- |
| `sync_full` | Cópias inteiras: a primeira, e a de agora |
| `sync_partial_ok` | Vezes em que bastou a diferença |
| `sync_partial_err` | Vezes em que pediu a diferença e não deu |

Em um servidor calmo, `sync_full` **não cresce**. Se ele sobe todo dia, as réplicas estão recomeçando.

## Por que a cópia inteira dói

O principal cria um processo filho, grava ou envia todos os dados pela rede e ainda guarda o que chega no meio. Com 20 GB, são minutos de rede cheia. Enquanto isso, a réplica carrega e não serve para quase nada.

## Que tamanho dar ao backlog

```text conversa
> CONFIG GET repl-backlog-size
1) "repl-backlog-size"
2) "1048576"
```

A conta: **quanto se escreve por segundo × quantos segundos de queda** você quer aguentar.

| Escrita por segundo | Queda de | Backlog |
| --- | --- | --- |
| 100 KB | 60 s | 6 MB |
| 1 MB | 60 s | 60 MB |
| 5 MB | 2 min | 600 MB |

Para saber quanto você escreve, olhe `master_repl_offset` duas vezes, com um minuto entre elas. A diferença é o número de bytes.

```ini
repl-backlog-size 64mb
```

Um valor generoso custa pouco: é uma vez só, e não por réplica.

## Medir o atraso

O atraso em bytes é a diferença entre o `master_repl_offset` do principal e o `offset` de cada réplica:

```js atraso.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6380' }).connect()
const info = await r.info('replication')
const ate = Number(info.match(/master_repl_offset:(\d+)/)[1])
for (const [, porta, estado, offset, lag] of info.matchAll(/port=(\d+),state=(\w+),offset=(\d+),lag=(\d+)/g)) {
  console.log(`réplica ${porta}: ${estado}, faltam ${ate - offset} bytes, notícia há ${lag} s`)
}
r.destroy()
```

O resultado:

```text saída
réplica 6381: online, faltam 0 bytes, notícia há 0 s
```

## Quando a réplica vive caindo

| Sintoma no registro | Causa | Saída |
| --- | --- | --- |
| `client-output-buffer-limit` | A réplica não dá conta do volume | Aumente o limite para `replica` |
| `Timeout receiving bulk data` | A foto demora mais que o tempo limite | Aumente `repl-timeout` (60 s) |
| Cópias inteiras em sequência | O backlog acaba antes de ela carregar | Aumente o backlog |
| `NOAUTH` | Falta a senha | `masterauth` |

> [!nao] Religou e não recomeçou?
>
> Ao desligar direito, a réplica grava no `dump.rdb` **em que ponto parou**. Se volta logo, pede só a diferença. Depois de uma troca de principal também vale: as outras réplicas seguem o novo sem copiar tudo, porque ele lembra o identificador do antigo.

> [!atencao] Ciclo sem fim
>
> Cópia inteira → o backlog estoura durante ela → a réplica cai → cópia inteira de novo. O principal passa o dia criando fotos e tudo fica lento. Se você vir `sync_full` subindo sem parar, dobre o backlog e o limite de saída das réplicas antes de procurar outra causa.
