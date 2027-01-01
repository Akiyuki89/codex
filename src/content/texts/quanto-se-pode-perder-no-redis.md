> [!definicao]
>
> A pergunta certa não é "o Redis perde dados?", e sim "**quantos segundos** de trabalho posso perder?". Esse número tem nome: **RPO**, do inglês *recovery point objective*. Cada forma de gravar tem o seu.

> [!analogia] Quanto da noite some?
>
> O quadro foi apagado às 21h. **Sem foto nem caderno**: some a noite inteira. Com a **última foto às 20h10**: somem 50 minutos. Com o **ajudante que anota e confere a cada segundo**: some o último pedido. Com o ajudante que só deixa a Ana responder "anotado!" **depois de conferir**: não some nada, mas cada pedido demora mais.

```animacao
quanto-da-noite-some-redis
```

## O teste

Um programa escreve sem parar e guarda o último número **confirmado**. No meio, derrubamos o servidor com `kill -9`. Depois de religar, comparamos:

```js queda.js
import { createClient } from 'redis'
import { execSync } from 'node:child_process'
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const sh = (c) => execSync(c, { stdio: 'pipe' })

async function testar(nome, opcoes) {
  const pasta = nome.replace(/\W+/g, '-')
  sh(`mkdir ${pasta}`)
  const ligar = () => sh(`redis-server --port 6381 --dir ${pasta} ${opcoes} --bind 0.0.0.0 --protected-mode no --daemonize yes`)
  const conectar = () => createClient({ url: 'redis://127.0.0.1:6381', socket: { reconnectStrategy: false } }).on('error', () => {}).connect()

  ligar(); await esperar(400)
  let r = await conectar()
  let confirmado = 0
  const derrubar = esperar(2600).then(() => sh(process.env.DERRUBAR))
  try { while (true) confirmado = await r.incr('pedidos') } catch { /* caiu */ }
  await derrubar

  ligar(); await esperar(600)
  r = await conectar()
  const voltou = Number(await r.get('pedidos'))
  console.log(nome.padEnd(16), '| confirmados', String(confirmado).padStart(6), '| perdidos', confirmado - voltou)
  r.destroy()
  sh('redis-cli -p 6381 SHUTDOWN NOSAVE'); await esperar(200)
}

await testar('sem gravar', '--save ""')
await testar('foto a cada 1 s', '--save "1 1"')
await testar('aof everysec', '--save "" --appendonly yes')
await testar('aof always', '--save "" --appendonly yes --appendfsync always')
```

O resultado:

```text saída
sem gravar       | confirmados  24774 | perdidos 24774
foto a cada 1 s  | confirmados  21253 | perdidos 7634
aof everysec     | confirmados  25066 | perdidos 0
aof always       | confirmados   4203 | perdidos 0
```

Leia a coluna "perdidos", mas também a "confirmados": com `always`, o servidor atendeu **menos** pedidos no mesmo tempo, porque cada um esperou o disco. (`DERRUBAR`, no código, é o comando `kill -9` da sua máquina.)

## Por que o everysec não perdeu nada aqui?

Porque há **dois tipos de queda**:

| Queda | O que acontece com o que estava a caminho do disco |
| --- | --- |
| **Só o programa** morre (`kill -9`, falta de memória) | O sistema operacional continua vivo e termina de gravar |
| **A máquina** desliga (energia, travamento) | A área de espera se perde: some até o último `fsync` |

O teste simula a primeira. Para a segunda, seria preciso puxar a tomada, e isso não fizemos. Nela, conte com **até cerca de 1 segundo** de perda com `everysec`. A documentação avisa que, com o disco muito ocupado, pode chegar a 2.

## A tabela para guardar

| Modo | Cai o programa | Cai a máquina |
| --- | --- | --- |
| Nada | Tudo | Tudo |
| RDB de fábrica | De 1 minuto a 1 hora | O mesmo |
| AOF `no` | Nada | Até uns 30 segundos |
| AOF `everysec` | Nada | Cerca de 1 segundo |
| AOF `always` | Nada | Nada do que foi respondido |
| O disco queima | Tudo | Tudo, em **qualquer** modo |

A última linha é o motivo de existirem réplicas e cópias em outro lugar.

> [!atencao] always não faz do Redis um banco de dinheiro
>
> Mesmo sem perder nada na queda, faltam ao Redis as regras, as relações e as transações com desfazer que um banco relacional oferece. Se o dado é um pagamento, grave no banco primeiro.
