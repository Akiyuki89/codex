> [!definicao]
>
> **Redlock** é uma receita para pegar a trava em **vários Redis separados** ao mesmo tempo. **Token de cerca** (*fencing token*) é um **número que só aumenta**, entregue com a trava. Quem guarda o dado final recusa números velhos.

> [!analogia] A senha do caixa eletrônico da noite
>
> O Caio pega a chave do cofre com a **senha número 33** e desmaia por dez minutos. A chave vence; a Lia pega com a **senha 34** e guarda o dinheiro. O Caio acorda, sem saber de nada, e vai mexer no cofre. Mas o cofre tem memória: "**já atendi a 34; a 33 não entra mais**". A trava falhou, e o dinheiro está a salvo, porque **o cofre** confere.

```animacao
senha-33-e-34-redis
```

## Onde a trava comum falha

O Redis copia os dados para a réplica **depois** de responder. Se o principal cai nesse instante, a réplica assume **sem saber da trava**:

| Momento | O que acontece |
| --- | --- |
| 1 | O Caio pega a trava no principal |
| 2 | O principal cai antes de copiar para a réplica |
| 3 | A réplica vira principal |
| 4 | A Lia pede a trava e **consegue** |

Dois donos. É raro, e, para evitar trabalho repetido, aceitável.

## A receita do Redlock

Cinco Redis **independentes**, sem réplica entre eles:

**Redlock**

```fluxo
Anotar a hora | Para medir o tempo gasto
Pedir a trava aos 5 | Mesma chave, mesma fita, mesmo prazo
Contar os que aceitaram | Precisa de 3 ou mais
Descontar o tempo gasto | O prazo válido encolheu
Conseguiu? Trabalhe | Se não, solte em todos
```

Se um cai, os outros quatro ainda guardam a memória. Aqui, com três, para caber no exemplo:

```bash
for p in 6380 6381 6382; do redis-server --port $p --save "" --daemonize yes > /dev/null; done
```

```js redlock.js
import { createClient } from 'redis'
import { randomUUID } from 'node:crypto'

const nos = await Promise.all([6380, 6381, 6382].map((porta) =>
  createClient({ url: `redis://127.0.0.1:${porta}`, socket: { reconnectStrategy: false } })
    .on('error', () => {}).connect()))
const maioria = Math.floor(nos.length / 2) + 1

async function pegar(nome, prazo) {
  const fita = randomUUID()
  const inicio = Date.now()
  const respostas = await Promise.allSettled(nos.map((no) => no.set(nome, fita, { NX: true, PX: prazo })))
  const votos = respostas.filter((r) => r.value === 'OK').length
  const sobra = prazo - (Date.now() - inicio)
  return { pegou: votos >= maioria && sobra > 0, votos }
}

console.log('Caio:', await pegar('trava:caixa', 5000))
await nos[0].sendCommand(['SHUTDOWN', 'NOSAVE']).catch(() => {})
console.log('Um dos três caiu.')
console.log('Lia: ', await pegar('trava:caixa', 5000))
for (const no of nos) no.destroy()
```

O resultado:

```text saída
Caio: { pegou: true, votos: 3 }
Um dos três caiu.
Lia:  { pegou: false, votos: 0 }
```

Mesmo com um servidor a menos, a Lia não conseguiu: os outros dois se lembram do Caio. No trabalho, use uma biblioteca pronta; os detalhes de erro são muitos.

## O que o Redlock não resolve

Há uma discussão famosa entre **Martin Kleppmann**, pesquisador de sistemas distribuídos, e **Salvatore Sanfilippo**, criador do Redis. O ponto: um programa pode **congelar** depois de pegar a trava, por uma pausa da linguagem ou da máquina. Ao acordar, o prazo já passou, e ele não sabe. Nenhuma quantidade de servidores impede isso.

## O token de cerca

A cada trava, um número novo, sempre maior:

```text conversa
Caio> INCR trava:caixa:token
(integer) 1
Lia> INCR trava:caixa:token
(integer) 2
```

O número vai junto com o trabalho, e **quem recebe** confere. Aqui o "cofre" é um script, mas poderia ser uma coluna no banco (`UPDATE … WHERE token < 34`):

```lua cofre.lua
local visto = tonumber(redis.call('HGET', KEYS[1], 'token') or '0')
if tonumber(ARGV[1]) < visto then
  return 'recusado: já vi a senha ' .. visto
end
redis.call('HSET', KEYS[1], 'token', ARGV[1], 'valor', ARGV[2])
return 'gravado'
```

```bash
redis-cli --eval cofre.lua cofre , 34 "fechado pela Lia"
redis-cli --eval cofre.lua cofre , 33 "fechado pelo Caio"
redis-cli HGET cofre valor
```

```text saída
gravado
recusado: já vi a senha 34
fechado pela Lia
```

## Qual usar

| Para quê | Use |
| --- | --- |
| Evitar trabalho repetido, sem dano se acontecer | A trava comum, em um Redis |
| Sobreviver à queda de um servidor | Redlock, ou um sistema de consenso como etcd ou ZooKeeper |
| Dois ao mesmo tempo causa prejuízo | Token de cerca conferido no destino |
| O destino é um banco relacional | Deixe o banco cuidar, com transação e chave única |

> [!atencao] Redlock com réplicas não é Redlock
>
> A receita pede servidores **sem ligação** entre si. Cinco nós de um cluster com cópias automáticas não servem. E manter cinco Redis só para travas costuma custar mais do que resolver a repetição no destino.
