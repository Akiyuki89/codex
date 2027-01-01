> [!definicao]
>
> Cada conexão ocupa memória e tem uma **bandeja de saída** (*output buffer*): as respostas que o Redis já preparou e o cliente ainda **não buscou**. Limites existem para que **um** cliente lento não derrube o servidor de todos.

> [!analogia] O cliente que não pega os pratos
>
> A cozinha põe os pratos do Ivo no balcão. Ele está no telefone e **não pega**. Vem outro, e outro. Em dez minutos, o balcão está tomado pelos pratos **dele**, e não há onde pôr os dos outros. A regra do Beto: **mais de vinte pratos parados**, os pratos saem e o Ivo perde a mesa. Parece duro, mas os outros comem.

```animacao
pratos-no-balcao-redis
```

## Quantas conexões

```bash
redis-server --port 6380 --maxclients 5 --save "" --daemonize yes > /dev/null
```

```js lotado.js
import { createClient } from 'redis'
const todos = []
for (let i = 1; i <= 6; i++) {
  const c = createClient({ url: 'redis://127.0.0.1:6380', socket: { reconnectStrategy: false }, disableClientInfo: true }).on('error', () => {})
  try {
    await c.connect()
    await c.ping()
    console.log('conexão', i, 'ok')
    todos.push(c)
  } catch (erro) { console.log('conexão', i, '→', erro.message) }
}
for (const c of todos) c.destroy()
```

O resultado:

```text saída
conexão 1 ok
conexão 2 ok
conexão 3 ok
conexão 4 ok
conexão 5 ok
conexão 6 → ERR max number of clients reached
```

De fábrica são **10.000**. Se o sistema não permitir tantos arquivos abertos, o Redis baixa o número e avisa no registro. Ver esse erro em um site comum quase sempre quer dizer **vazamento**: conexões abertas e nunca fechadas.

## O leitor lento

Vamos imitar o Ivo: um cliente que pede muita coisa e **não lê** a resposta.

```js lento.js
import net from 'node:net'
import { createClient } from 'redis'
const r = await createClient({ url: process.env.REDIS_URL, name: 'vigia' }).connect()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
await r.set('foto', 'x'.repeat(1_000_000))
await r.configSet('client-output-buffer-limit', 'normal 20mb 0 0')

const ivo = net.connect(6390, '127.0.0.1').on('error', () => {})
let fechou = false
ivo.on('close', () => { fechou = true })
ivo.write('CLIENT SETNAME ivo\r\n')
ivo.pause()

for (let i = 1; i <= 60 && !fechou; i++) {
  ivo.write('GET foto\r\n')
  await esperar(5)
  const linha = (await r.sendCommand(['CLIENT', 'LIST'])).split('\n').find((l) => l.includes('name=ivo'))
  if (!linha) { console.log('depois de', i, 'pedidos: o Ivo foi desligado'); break }
  if (i % 8 === 0) console.log('pedido', i, '→ esperando para ser lido:', (linha.match(/omem=(\d+)/)[1] / 1e6).toFixed(0), 'MB')
}
await r.configSet('client-output-buffer-limit', 'normal 0 0 0')
ivo.destroy(); r.destroy()
```

O resultado:

```text saída
pedido 8 → esperando para ser lido: 0 MB
pedido 16 → esperando para ser lido: 8 MB
pedido 24 → esperando para ser lido: 16 MB
depois de 29 pedidos: o Ivo foi desligado
```

Um único cliente segurou megabytes no servidor. Ao passar do limite, foi desligado.

## Os limites de fábrica

```ini
client-output-buffer-limit normal  0 0 0
client-output-buffer-limit replica 256mb 64mb 60
client-output-buffer-limit pubsub  32mb 8mb 60
```

Cada linha: **tipo**, limite duro, limite mole e segundos. `pubsub 32mb 8mb 60` quer dizer: "passou de 32 MB, desligo já; ficou acima de 8 MB por 60 segundos, desligo também".

| Tipo | Quem é | Por que o limite |
| --- | --- | --- |
| `normal` | O seu site | `0`: sem limite. Ele pede e espera, e raramente acumula |
| `pubsub` | Ouvintes de canais | Não pediram; recebem o que vier. O lento acumula |
| `replica` | Réplicas | Muito volume durante a cópia inicial |

Ouvintes de Pub/Sub que "caem sozinhos" em horário de pico quase sempre batem nesse limite. Antes de aumentá-lo, pergunte por que eles leem devagar.

## Um teto para todos

`maxmemory-clients` soma a memória de **todas** as conexões. Ao passar, desliga as mais pesadas primeiro:

```text conversa
> CONFIG SET maxmemory-clients 100mb
OK
> CONFIG GET maxmemory-clients
1) "maxmemory-clients"
2) "104857600"
```

Aceita também porcentagem do `maxmemory`, como `5%`. Uma conexão de administração pode se proteger com `CLIENT NO-EVICT ON`.

## Conexões paradas

| Opção | De fábrica | Faz |
| --- | --- | --- |
| `timeout` | 0 | Fecha quem está parado há tantos segundos. 0 é nunca |
| `tcp-keepalive` | 300 | De tempos em tempos, confere se o outro lado ainda existe |

Com um pool de conexões, deixe `timeout 0`: senão o servidor fecha por baixo, e o programa descobre no meio de um pedido.

> [!atencao] Aumentar o maxclients não cura vazamento
>
> Com 10 mil conexões abertas por engano, subir para 20 mil dá mais uma semana. Use `CLIENT LIST` com **nomes** nas conexões, ache o programa que abre sem fechar e troque por uma conexão compartilhada. Um site médio vive bem com algumas dezenas.
