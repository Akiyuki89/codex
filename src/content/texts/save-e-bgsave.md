> [!definicao]
>
> Antes de uma atualização ou de uma mudança grande, você quer a foto **agora**. Dois comandos fazem isso: **`BGSAVE`** (*background save*, "gravar ao fundo") e **`SAVE`**. Na prática, usa-se o primeiro.

> [!analogia] Fechar o balcão para fotografar?
>
> Com **`SAVE`**, a Ana para tudo, manda a fila esperar e fotografa com calma. Com **`BGSAVE`**, ela entrega a câmera a um ajudante e **segue atendendo**. A foto sai igual. Só muda quem fica esperando.

```animacao
quem-tira-a-foto-redis
```

## A foto em segundo plano

```bash
redis-cli SET mesa:4 calabresa
redis-cli BGSAVE
sleep 0.5
redis-cli INFO persistence | grep -E 'bgsave_in_progress|last_bgsave_status|last_bgsave_time'
```

```text saída
OK
Background saving started
rdb_bgsave_in_progress:0
rdb_last_bgsave_status:ok
rdb_last_bgsave_time_sec:0
```

`BGSAVE` responde **antes de terminar**. Para saber se acabou, espere `rdb_bgsave_in_progress:0` e confira se o estado é `ok`.

Em um roteiro, compare a hora da última foto:

```bash
antes=$(redis-cli LASTSAVE)
sleep 1.1
redis-cli BGSAVE
while [ "$(redis-cli LASTSAVE)" = "$antes" ]; do sleep 0.2; done
echo "Foto nova pronta"
```

```text saída
Background saving started
Foto nova pronta
```

`LASTSAVE` devolve um número de segundos desde 1970. Mudou? A foto é nova.

## Quanto o SAVE trava

Meio milhão de chaves, e um cliente pedindo `PING` o tempo todo:

```js travar.js
import { createClient } from 'redis'
const url = process.env.REDIS_URL
const r = await createClient({ url }).connect()
const fila = await createClient({ url }).connect()
await r.eval("for i = 1, 500000 do redis.call('SET', 'cliente:' .. i, 'pizza de calabresa ' .. i) end")

async function maiorEspera(ordem) {
  let pior = 0, parar = false
  const espiar = (async () => {
    while (!parar) {
      const t = performance.now()
      await fila.ping()
      pior = Math.max(pior, performance.now() - t)
    }
  })()
  await ordem()
  while ((await r.info('persistence')).includes('rdb_bgsave_in_progress:1')) await new Promise((ok) => setTimeout(ok, 20))
  parar = true
  await espiar
  return Math.round(pior)
}

console.log('SAVE   → pior espera:', await maiorEspera(() => r.sendCommand(['SAVE'])), 'ms')
console.log('BGSAVE → pior espera:', await maiorEspera(() => r.bgSave()), 'ms')
await r.flushAll()
r.destroy(); fila.destroy()
```

O resultado:

```text saída
SAVE   → pior espera: 148 ms
BGSAVE → pior espera: 5 ms
```

Com `SAVE`, a fila parou pelo tempo inteiro da gravação. Com dez vezes mais dados, seriam dez vezes mais. Use-o só se não houver ninguém conectado.

## Uma foto de cada vez

Se já houver uma gravação, `BGSAVE` responde com erro. E se for o AOF que está sendo reescrito, `BGSAVE SCHEDULE` deixa a foto **marcada** para logo depois.

## Ao desligar

| Ordem | O que faz |
| --- | --- |
| `SHUTDOWN` | Grava, se houver linha `save` ou AOF, e sai |
| `SHUTDOWN SAVE` | Grava mesmo sem linha `save` |
| `SHUTDOWN NOSAVE` | Sai sem gravar. Útil depois de um engano |
| `SHUTDOWN ABORT` | Desiste de um desligamento que está esperando as réplicas |

Se a gravação falhar, o `SHUTDOWN` **não desliga**: ele avisa do erro e continua no ar. Melhor que perder tudo. `FORCE` ignora essa proteção.

## Guardar a configuração também

`CONFIG SET` muda só a memória. Para escrever no arquivo:

```ini pizzaria.conf
port 6380
# fotos da pizzaria
save 3600 1
```

```bash
redis-server ./pizzaria.conf --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 CONFIG SET save "900 1"
redis-cli -p 6380 CONFIG REWRITE
grep -A1 'pizzaria' pizzaria.conf
redis-cli -p 6380 SHUTDOWN NOSAVE
```

```text saída
OK
OK
# fotos da pizzaria
save 900 1
```

O `CONFIG REWRITE` trocou o valor e **manteve o comentário**. Em um servidor que subiu sem arquivo, ele responde com erro.

> [!atencao] Não agende SAVE
>
> Roteiros antigos da internet chamam `SAVE` a cada hora. Em um banco pequeno, ninguém percebe. Ele cresce, e um dia o site congela de hora em hora sem explicação. Troque por `BGSAVE`.
