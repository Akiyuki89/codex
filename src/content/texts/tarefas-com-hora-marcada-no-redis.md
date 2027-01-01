> [!definicao]
>
> Uma **fila com atraso** guarda tarefas para **fazer depois**: lembrar o cliente em uma hora, cancelar o pedido não pago em 15 minutos. No Redis, ela é um [sorted set](/conceitos/sorted-sets-no-redis) em que a **pontuação é o horário**.

> [!analogia] O quadro de despertadores
>
> A Ana tem um quadro com **bilhetes presos na ordem da hora**: "20h15, ligar para a Rosa", "20h40, tirar o pão". Ela não lê todos. De minuto em minuto, olha **só o de cima**: já deu a hora? Se sim, tira e passa para quem vai fazer. Se não, nenhum outro deu, e ela volta ao trabalho.

```animacao
bilhetes-por-hora-redis
```

## Marcar, cancelar, adiar

Usamos horários pequenos, em segundos, para ficar legível:

```text conversa
> ZADD agenda 100 "ligar:rosa" 200 "tirar:pao" 300 "fechar:caixa"
(integer) 3
> ZRANGE agenda -inf 150 BYSCORE
1) "ligar:rosa"
> ZREM agenda "tirar:pao"
(integer) 1
> ZADD agenda 400 "fechar:caixa"
(integer) 0
> ZRANGE agenda 0 -1 WITHSCORES
1) "ligar:rosa"
2) "100"
3) "fechar:caixa"
4) "400"
```

"São 150 agora. O que já passou da hora?" Só a ligação da Rosa.

## Retirar sem repetir

Com **dois** ajudantes olhando a agenda, os dois veem a mesma tarefa. É preciso **tirar da agenda e pôr na fila** em um passo só. Um script resolve:

```lua vencidas.lua
local agora = tonumber(ARGV[1])
local prontas = redis.call('ZRANGE', KEYS[1], '-inf', agora, 'BYSCORE', 'LIMIT', 0, 100)

for _, tarefa in ipairs(prontas) do
  redis.call('ZREM', KEYS[1], tarefa)
  redis.call('RPUSH', KEYS[2], tarefa)
end

return #prontas
```

O limite de 100 por vez evita um script demorado se a agenda acumulou.

```bash
redis-cli ZADD agenda 100 ligar:rosa 120 avisar:ivo 300 fechar:caixa > /dev/null
redis-cli --eval vencidas.lua agenda fila , 150
redis-cli --eval vencidas.lua agenda fila , 150
redis-cli LRANGE fila 0 -1
```

```text saída
2
0
ligar:rosa
avisar:ivo
```

Na segunda chamada, `0`: já tinham ido. Dois ajudantes podem rodar isso ao mesmo tempo, sem repetir nada.

## Montado em um programa

```js agenda.js
import { createClient } from 'redis'
import { readFile } from 'node:fs/promises'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()
const script = await readFile('vencidas.lua', 'utf8')

const inicio = Date.now()
const marcar = (tarefa, daquiAMs) => redis.zAdd('agenda', { score: Date.now() + daquiAMs, value: tarefa })

await marcar('tirar o pão', 600)
await marcar('ligar para a Rosa', 250)

while ((await redis.zCard('agenda')) || (await redis.lLen('fila'))) {
  await redis.eval(script, { keys: ['agenda', 'fila'], arguments: [String(Date.now())] })
  for (let t; (t = await redis.lPop('fila')); ) {
    console.log(`${t}, depois de ${Math.round((Date.now() - inicio) / 100) / 10} s`)
  }
  await new Promise((ok) => setTimeout(ok, 50))
}
redis.close()
```

O resultado:

```text saída
ligar para a Rosa, depois de 0.3 s
tirar o pão, depois de 0.6 s
```

A Rosa foi marcada depois e saiu primeiro: quem manda é o horário.

## Tarefas que se repetem

"Todo dia às 23h" é uma tarefa que, ao ser feita, **marca a próxima**. Faça isso no mesmo script que a retira, para não perder a corrente.

## Por que não usar o vencimento de uma chave

Parece mais curto: crie uma chave com prazo e ouça o aviso de que ela venceu. Mas:

| | Sorted set | Aviso de vencimento |
| --- | --- | --- |
| O programa estava fora do ar | A tarefa espera | O aviso **se perdeu** |
| Pontualidade | O intervalo que você escolher | Depende da limpeza |
| Ver o que está marcado | `ZRANGE` | Não há lista |

> [!atencao] O relógio de quem?
>
> Se cada ajudante usa o relógio da própria máquina e eles discordam, tarefas saem antes da hora. Use o relógio **do Redis**, com o comando `TIME`, dentro do script. Assim só existe uma hora certa.
