> [!definicao]
>
> Um **tempo limite** é o prazo máximo para responder. Sem ele, um banco lento segura o pedido, que segura memória e conexão, até o servidor inteiro parar. No Fastify, o prazo da rota é o **`handlerTimeout`**, e o aviso de "pare" é o **`request.signal`**.

> [!analogia] A ampulheta
>
> No jogo de tabuleiro, vira-se a **ampulheta** e o jogador pensa. Caiu o último grão, a vez passa, com ou sem resposta. Isso não impede o jogador de continuar pensando sozinho. Alguém precisa dizer: "pode parar, já passou". A ampulheta é o prazo, e o aviso é o signal.

```animacao
ampulheta-do-jogo-fastify
```

## O prazo da rota

```ts servidor.ts
import { setTimeout as esperar } from 'node:timers/promises'
import Fastify from 'fastify'

const app = Fastify({ handlerTimeout: 1000 })

app.get('/teimosa', async () => {
  await esperar(1500)
  console.log('teimosa: terminei, e ninguém viu')
  return { ok: true }
})

app.get('/educada', async (request) => {
  await esperar(1500, undefined, { signal: request.signal })
  console.log('educada: esta linha não aparece')
  return { ok: true }
})

app.get('/lenta', { handlerTimeout: 5000 }, async () => {
  await esperar(1500)
  return { ok: true }
})

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/teimosa
curl http://localhost:3000/educada
curl http://localhost:3000/lenta
```

```json
{"statusCode":503,"code":"FST_ERR_HANDLER_TIMEOUT","error":"Service Unavailable","message":"Request timed out after 1000 ms on route '/teimosa'"}
{"statusCode":503,"code":"FST_ERR_HANDLER_TIMEOUT","error":"Service Unavailable","message":"Request timed out after 1000 ms on route '/educada'"}
{"ok":true}
```

As duas primeiras receberam 503 depois de um segundo. A terceira tem prazo próprio e terminou. No terminal do servidor:

```text
teimosa: terminei, e ninguém viu
```

O prazo é **cooperativo**: o Fastify responde ao cliente, mas não consegue interromper uma função no meio. A `/teimosa` continuou trabalhando à toa. A `/educada` passou o `signal` adiante e parou.

## Passe o signal adiante

O `request.signal` dispara em dois casos: o prazo acabou, ou **o cliente desistiu** e fechou a conexão. Muita coisa no Node aceita um signal:

```ts
const resposta = await fetch('https://frete.test/calcular', {
  signal: AbortSignal.any([request.signal, AbortSignal.timeout(2000)]),
})
```

O `AbortSignal.any` junta dois motivos para parar: o fim do pedido e um prazo menor, só desta chamada. Se o frete demora mais que dois segundos, você ainda tem tempo de responder algo útil:

```ts frete.ts
import { setTimeout as esperar } from 'node:timers/promises'
import Fastify from 'fastify'

const correios = (signal: AbortSignal) => esperar(5000, { centavos: 1200 }, { signal })

const app = Fastify({ handlerTimeout: 1000 })
app.get('/frete', async (request) => {
  try {
    return await correios(AbortSignal.any([request.signal, AbortSignal.timeout(300)]))
  } catch (erro) {
    if (request.signal.aborted) throw erro
    return { centavos: null, aviso: 'Frete calculado na entrega' }
  }
})

console.log((await app.inject('/frete')).body)
```

```bash
node frete.ts
```

```json
{"centavos":null,"aviso":"Frete calculado na entrega"}
```

## Os outros relógios

| Opção | Conta o quê | Padrão |
| --- | --- | --- |
| `handlerTimeout` | A rota inteira, dos hooks à resposta | 0, sem prazo |
| `requestTimeout` | O tempo para o cliente **enviar** o pedido inteiro | 0, sem prazo |
| `connectionTimeout` | Conexão parada, sem nenhum byte | 0, sem prazo |
| `keepAliveTimeout` | Conexão aberta à espera do próximo pedido | 72 segundos |
| `pluginTimeout` | Um plugin na partida | 10 segundos |

O `requestTimeout` defende de quem envia um byte por minuto só para ocupar o servidor. A documentação do Fastify sugere 120 segundos quando **não há proxy** na frente.

> [!nao] O prazo do banco é outro
>
> Cancelar a espera no Node não cancela a consulta no PostgreSQL. O `pg` não recebe signal. Defina também o `statement_timeout`, na conexão, e o próprio banco desiste.

> [!sim] Do maior para o menor
>
> Se o proxy espera 60 segundos, a rota deve desistir antes, com 30, e a chamada externa antes ainda, com 5. Assim quem está mais perto do problema responde, com uma mensagem melhor.

> [!atencao] Não é para tarefa longa
>
> Gerar um relatório de dez minutos não cabe numa resposta. Aceite o pedido com status 202, coloque numa [fila](/conceitos/filas-no-node) e deixe o cliente consultar depois.
