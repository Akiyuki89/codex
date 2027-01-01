> [!definicao]
>
> Um comando que demora 300 milissegundos não atrasa só quem pediu. Atrasa **todos**, porque o Redis atende um de cada vez. **`KEYS`** e **`FLUSHALL`** são os mais famosos, e não são os únicos.

> [!analogia] "Leia o quadro todo para mim"
>
> Um cliente pede: "**leia em voz alta tudo o que está escrito no quadro**". São dez mil linhas. A Ana começa. Atrás dele, quarenta pessoas que queriam só saber o preço da calabresa. Com três linhas no quadro, ninguém perceberia. O pedido é o mesmo; **o quadro é que cresceu**.

```animacao
leia-o-quadro-todo-redis
```

## Quanto dói

Meio milhão de chaves. Enquanto outro cliente pede `PING` sem parar, rodamos cada comando e anotamos a **pior espera** dele:

```js dor.js
import { createClient } from 'redis'
const url = process.env.REDIS_URL
const r = await createClient({ url }).connect()
const vizinho = await createClient({ url }).connect()
const encher = () => r.eval("for i = 1, 500000 do redis.call('SET', 'c:' .. i, 'x') end")

async function piorEspera(nome, tarefa) {
  let pior = 0, parar = false
  const espiar = (async () => {
    while (!parar) {
      const t = performance.now()
      await vizinho.ping()
      pior = Math.max(pior, performance.now() - t)
    }
  })()
  await new Promise((ok) => setTimeout(ok, 30))
  await tarefa()
  parar = true
  await espiar
  console.log(nome.padEnd(16), String(Math.round(pior)).padStart(4), 'ms')
}

await encher()
await piorEspera('KEYS nada*', () => r.keys('nada*'))
await piorEspera('SCAN completo', async () => { for await (const _ of r.scanIterator({ MATCH: 'nada*', COUNT: 1000 })); })
await piorEspera('FLUSHALL SYNC', () => r.flushAll('SYNC'))
await encher()
await piorEspera('FLUSHALL ASYNC', () => r.flushAll('ASYNC'))
r.destroy(); vizinho.destroy()
```

O resultado:

```text saída
KEYS nada*        172 ms
SCAN completo      19 ms
FLUSHALL SYNC       5 ms
FLUSHALL ASYNC      0 ms
```

Com dez vezes mais chaves, multiplique por dez a primeira e a terceira linha. As outras duas quase não mudam.

## O que usar no lugar

| Em vez de | Use | Por quê |
| --- | --- | --- |
| `KEYS sessao:*` | `SCAN 0 MATCH sessao:* COUNT 500` | Um pedaço por vez |
| `FLUSHALL` | `FLUSHALL ASYNC` | A memória é liberada ao fundo |
| `DEL` em chave gigante | `UNLINK` | Idem |
| `HGETALL` com milhares de campos | `HSCAN`, ou `HMGET` com os que precisa | |
| `SMEMBERS` enorme | `SSCAN` | |
| `LRANGE fila 0 -1` | `LRANGE fila 0 99` | Página por página |
| `SORT` em lista grande | Um sorted set | Já fica em ordem |
| `SINTER` de conjuntos enormes | `SINTERCARD … LIMIT`, ou faça numa réplica | |
| Script Lua com laço longo | Dividir em lotes | |
| `SAVE` | `BGSAVE` | |

> [!nao] Nem todo KEYS é crime
>
> Em um banco de testes com cem chaves, `KEYS *` é prático. O problema é o costume: a mão digita sozinha, na janela errada. Crie o hábito do `redis-cli --scan --pattern 'sessao:*'`.

## Ler o custo antes de usar

Cada página da documentação traz a **complexidade**, uma forma curta de dizer como o tempo cresce:

```bash
for c in GET HGETALL ZRANGE KEYS; do redis-cli COMMAND DOCS $c | grep -A1 '^complexity' | tail -1 | sed "s/^/$c: /"; done
```

```text saída
GET: O(1)
HGETALL: O(N) where N is the size of the hash.
ZRANGE: O(log(N)+M) with N being the number of elements in the sorted set and M the number of elements returned.
KEYS: O(N) with N being the number of keys in the database, under the assumption that the key names in the database and the gi
```

| Escrita | Em português |
| --- | --- |
| `O(1)` | O mesmo tempo, com dez ou dez milhões |
| `O(log(N))` | Quase não cresce: um milhão são 20 passos |
| `O(N)` | Dobrou a quantidade, dobrou o tempo |

O `N` importa. No `HGETALL`, é o tamanho **daquele hash**: com dez campos, é ótimo. No `KEYS`, é o **banco inteiro**.

## Por que ninguém percebe antes

No computador de quem programa há cinquenta chaves, e tudo responde em menos de 1 milissegundo. O comando vai para produção, com três milhões. Duas defesas:

- **Encha o banco de testes** com uma quantidade parecida com a real.
- **Proíba por ACL** nos programas: `-@dangerous`. O erro aparece no primeiro teste.

> [!atencao] O KEYS escondido
>
> Você talvez nunca tenha escrito `KEYS`, e ele está lá: em um painel de administração, em uma biblioteca de cache com "limpar por padrão", em um robô de relatório. Procure com `INFO commandstats`, na linha `cmdstat_keys`. Se ela existe, alguém está chamando.
