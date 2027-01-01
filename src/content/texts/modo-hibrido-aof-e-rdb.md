> [!definicao]
>
> "**Híbrido**" quer dizer duas coisas no Redis. A primeira já vem pronta: a **base** do AOF é uma **foto** no formato RDB. A segunda é escolha sua: manter o AOF **e** as fotos automáticas do `dump.rdb`.

> [!analogia] O caderno que começa com uma foto colada
>
> Um caderno com três anos de linhas levaria horas para reler. Então o ajudante faz assim: na **primeira página** ele **cola uma foto** do quadro de hoje de manhã. Dali em diante, anota as mudanças. Para refazer, é copiar a foto e ler **só as linhas de hoje**.

```animacao
foto-colada-no-caderno-redis
```

## A foto dentro do caderno

```bash
redis-server --port 6380 --save "" --appendonly yes --daemonize yes > /dev/null; sleep 0.5
redis-cli -p 6380 EVAL "for i = 1, 1000 do redis.call('INCR', 'pizzas') end" 0 > /dev/null
redis-cli -p 6380 BGREWRITEAOF
sleep 1
redis-cli -p 6380 INCR pizzas
tr -d '\r' < appendonlydir/appendonly.aof.manifest
head -c 9 appendonlydir/appendonly.aof.2.base.rdb; echo
tr -d '\r' < appendonlydir/appendonly.aof.2.incr.aof | paste -sd' '
```

```text saída
Background append only file rewriting started
1001
file appendonly.aof.2.base.rdb seq 2 type b
file appendonly.aof.2.incr.aof seq 2 type i startoffset 1002
REDIS0015
*2 $6 SELECT $1 0 *2 $4 INCR $6 pizzas
```

- `type b` é a **base**; `type i`, as mudanças.
- A base começa com a palavra `REDIS`: é um arquivo RDB de verdade.
- Os mil `INCR` viraram **um número na foto**. No caderno ficou só o que veio depois.

Quem controla isso é `aof-use-rdb-preamble`, ligado de fábrica. Com `no`, a base seria uma lista de comandos, maior e mais lenta de ler.

## Quanto se ganha ao ligar

O mesmo banco, com 200 mil chaves, guardado das duas formas:

```js comparar.js
import { createClient } from 'redis'
import { execSync } from 'node:child_process'
import { statSync, readdirSync } from 'node:fs'
const sh = (c) => execSync(c, { stdio: 'pipe' }).toString()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

for (const foto of ['no', 'yes']) {
  const pasta = `base-${foto}`
  sh(`mkdir ${pasta}`)
  const ligar = `redis-server --port 6381 --dir ${pasta} --save "" --appendonly yes --aof-use-rdb-preamble ${foto} --bind 0.0.0.0 --protected-mode no --logfile log --daemonize yes`
  sh(ligar); await esperar(500)
  const r = await createClient({ url: 'redis://127.0.0.1:6381' }).connect()
  await r.eval("for i = 1, 200000 do redis.call('SET', 'cliente:' .. i, 'pizza de calabresa numero ' .. i) end")
  await r.bgRewriteAof(); await esperar(2500)
  r.destroy()
  sh('redis-cli -p 6381 SHUTDOWN'); await esperar(300)

  const base = readdirSync(`${pasta}/appendonlydir`).find((a) => a.includes('base'))
  const mb = statSync(`${pasta}/appendonlydir/${base}`).size / 1e6
  sh(ligar); await esperar(1500)
  const tempo = sh(`grep 'loaded from base file' ${pasta}/log | tail -1`).match(/([\d.]+) seconds/)[1]
  sh('redis-cli -p 6381 SHUTDOWN'); await esperar(300)
  console.log(foto === 'yes' ? 'Base em foto:    ' : 'Base em comandos:', mb.toFixed(1), 'MB, lida em', tempo, 's')
}
```

O resultado:

```text saída
Base em comandos: 14.4 MB, lida em 0.167 s
Base em foto:     9.6 MB, lida em 0.071 s
```

Os tempos são desta máquina, mas a proporção ensina: menor e mais rápida. Com dezenas de gigabytes, essa diferença vira minutos com o site fora do ar.

## Os dois ligados ao mesmo tempo

```ini
appendonly yes
appendfsync everysec
save 3600 1
```

| Arquivo | Serve para |
| --- | --- |
| `appendonlydir/` | Religar perdendo pouco |
| `dump.rdb` | Copiar para fora: um arquivo só, fácil de guardar |

Ao religar, o Redis lê o **AOF** e ignora o `dump.rdb`, porque o caderno é o mais completo. É a combinação que a documentação recomenda para quem dá valor aos dados.

> [!atencao] Não copie só um pedaço da pasta
>
> Base, incremental e manifesto são um conjunto. Um sem o outro não serve. Para copiar com o servidor ligado, use os passos do artigo sobre [cópias agendadas](/conceitos/agendar-copias-do-redis).
