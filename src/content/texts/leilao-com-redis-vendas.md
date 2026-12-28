> [!definicao]
>
> Um **stream** é um diário de mensagens dentro do Redis. Um **grupo de consumidores** divide essas mensagens entre vários programas e lembra quais foram entregues e **ainda não foram confirmadas**.

> [!analogia] A comanda no espeto
>
> O garçom espeta o pedido no balcão. Um cozinheiro pega, mas a comanda **continua marcada como “em preparo”** até o prato sair. Se ele passar mal, o chefe olha o espeto, vê a comanda parada e entrega a outro. Pedido nenhum some junto com o cozinheiro.

```animacao
comanda-no-espeto-redis
```

## Por que não cobrar na hora

Cobrar demora e falha. Se o servidor do site cobrasse ao bater o martelo, uma queda naquele instante deixaria o lote fechado e ninguém cobrado.

Com a fila, o trabalho se divide:

**A vida de uma venda**

```fluxo
A função encerra o lote e grava a venda no stream
Um caixa livre recebe a venda
Ele cobra
Ele confirma, e a venda sai do stream
Se ele cair antes de confirmar, outro caixa recebe a mesma venda
```

## O caixa

```ts src/infra/vendas-em-stream.ts
import type { FilaDeVendas } from '../aplicacao/portas.ts'
import type { Redis } from './conexao.ts'
import { VENDAS } from './leiloes-no-redis.ts'

const GRUPO = 'caixa'
export const MORTAS = 'vendas:mortas'

type Entrega = { id: string; message: Record<string, string>; deliveriesCounter?: number }
type Ajustes = { consumidor: string; paradaApos?: number; tentativas?: number }

export function vendasEmStream(redis: Redis, { consumidor, paradaApos = 30_000, tentativas = 5 }: Ajustes): FilaDeVendas {
  return {
    async atender(tratar, parar) {
      // Quem espera novidade ocupa a conexão inteira, por isso o leitor tem uma só para ele.
      const leitor = redis.duplicate()
      leitor.on('error', (erro) => console.error('Leitor:', erro.message))
      await leitor.connect()
      await redis.xGroupCreate(VENDAS, GRUPO, '0', { MKSTREAM: true }).catch((erro) => {
        if (!erro.message.startsWith('BUSYGROUP')) throw erro // o grupo já existia
      })

      async function cuidar(id: string, campos: Record<string, string>, entregas: number) {
        // Mandaram fechar agora: devolve sem contar como tentativa, e outro caixa pega já.
        if (parar.aborted) return void (await redis.xNack(VENDAS, GRUPO, 'SILENT', id))
        if (entregas >= tentativas) return void (await redis.multi().xAdd(MORTAS, '*', campos).xAckDel(VENDAS, GRUPO, id).exec())
        try {
          await tratar({ lote: campos.lote, pessoa: campos.pessoa, centavos: Number(campos.centavos) })
          await redis.xAckDel(VENDAS, GRUPO, id)
        } catch (erro) {
          console.error(`Venda do lote ${campos.lote} falhou, volta em ${paradaApos} ms:`, (erro as Error).message)
        }
      }

      while (!parar.aborted) {
        // CLAIM: além das novas, traz as que outro caixa pegou e não terminou.
        const opcoes = { COUNT: 10, BLOCK: 500, CLAIM: paradaApos }
        const lidas = await leitor.xReadGroup(GRUPO, consumidor, { key: VENDAS, id: '>' }, opcoes)
        const vendas: Entrega[] = lidas?.[0].messages ?? []
        await Promise.all(vendas.map((v) => cuidar(v.id, v.message, v.deliveriesCounter ?? 0)))
      }
      await leitor.close()
    },
  }
}
```

Os comandos que fazem a segurança:

| Comando | Em palavras |
| --- | --- |
| `XREADGROUP … CLAIM 30000` | “Quero vendas novas e também as paradas há mais de 30 segundos” |
| `XACKDEL` | “Terminei, pode apagar” |
| `XNACK … SILENT` | “Peguei e não vou fazer. Entregue a outro agora” |
| `XADD vendas:mortas` | “Já tentamos cinco vezes. Alguém precisa olhar” |

Quando a cobrança dá erro, o caixa **não faz nada**. A venda continua pendente e volta sozinha em 30 segundos. Essa pausa protege a empresa de cobrança, que talvez esteja com problema.

## Os trinta segundos não são chute

A espera precisa ser **maior que a cobrança mais demorada**. A nossa desiste em 5 segundos, e as dez vendas de uma rodada são cobradas ao mesmo tempo, com `Promise.all`. Se fossem uma a uma, a décima poderia esperar 50 segundos, e outro caixa a pegaria com o primeiro ainda vivo.

## Cobrar duas vezes sem cobrar em dobro

Há um buraco que fila nenhuma tapa: o caixa cobra e cai **antes** de confirmar. Outro caixa vai cobrar de novo. A saída é mandar junto um número de protocolo:

```ts src/aplicacao/casa.ts
export const cobrarVenda = (cobrancas: Cobrancas) => (venda: Venda) =>
  cobrancas.cobrar({ chave: `leilao:${venda.lote}`, pessoa: venda.pessoa, centavos: venda.centavos })
```

Cada lote é vendido uma vez, então `leilao:relogio` serve de protocolo. A empresa de cobrança que já viu esse número responde “já cobrei” e não cobra outra vez.

```ts src/infra/servicos-http.ts
import type { Catalogo, Cobrancas } from '../aplicacao/portas.ts'

export const catalogoPorHttp = (url: string): Catalogo => ({
  async descrever(id) {
    const res = await fetch(`${url}/${id}`, { signal: AbortSignal.timeout(3_000) })
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`O catálogo respondeu ${res.status}`)
    const { titulo, texto } = (await res.json()) as { titulo: string; texto: string }
    return { titulo, texto }
  },
})

export const cobrancaPorHttp = (url: string): Cobrancas => ({
  async cobrar({ chave, pessoa, centavos }) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': chave },
      body: JSON.stringify({ pessoa, centavos }),
      signal: AbortSignal.timeout(5_000),
    })
    if (!res.ok) throw new Error(`A cobrança respondeu ${res.status}`)
  },
})
```

## O programa

```ts src/caixa.ts
import { cobrancaPorHttp } from './infra/servicos-http.ts'
import { montarCaixa } from './montar.ts'

const { REDIS_URL = 'redis://127.0.0.1:6379', COBRANCA_URL } = process.env
if (!COBRANCA_URL) throw new Error('Defina COBRANCA_URL')

const parar = new AbortController()
for (const sinal of ['SIGTERM', 'SIGINT'] as const) process.once(sinal, () => parar.abort())

const caixa = await montarCaixa({ redis: REDIS_URL, cobrancas: cobrancaPorHttp(COBRANCA_URL) })
console.log('Caixa aberto')
await caixa.atender(parar.signal)
console.log('Caixa fechado, nada ficou pela metade')
```

Ao receber `SIGTERM`, ele para de pegar vendas, termina as que estão na mão e sai. Pode rodar em quantas cópias você quiser.

## A prova

```ts testes/vendas.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { cobrarVenda } from '../src/aplicacao/casa.ts'
import { VENDAS } from '../src/infra/leiloes-no-redis.ts'
import { MORTAS, vendasEmStream } from '../src/infra/vendas-em-stream.ts'
import { redis } from './base.ts'

test('o caixa morre no meio, e outro termina a cobrança', async () => {
  await redis.xAdd(VENDAS, '*', { lote: 'relogio', pessoa: 'ana', centavos: '1000' })
  const parar = new AbortController()
  const chaves: string[] = []

  // O primeiro cobra e "morre" antes de confirmar: a promessa só termina no fim do teste.
  const morte = Promise.withResolvers<void>()
  const primeiro = cobrarVenda({ cobrar: ({ chave }) => (chaves.push(chave), morte.promise) })
  const turnoPerdido = vendasEmStream(redis, { consumidor: 'caixa-1' }).atender(primeiro, parar.signal)
  while (chaves.length < 1) await esperar(10)

  const segundo = cobrarVenda({ cobrar: async ({ chave }) => void chaves.push(chave) })
  const turno = vendasEmStream(redis, { consumidor: 'caixa-2', paradaApos: 100 }).atender(segundo, parar.signal)
  while (chaves.length < 2) await esperar(10)
  parar.abort()
  await turno
  assert.equal(await redis.xLen(VENDAS), 0)
  assert.deepEqual(chaves, ['leilao:relogio', 'leilao:relogio']) // mesma chave: quem recebe cobra uma vez

  morte.resolve()
  await turnoPerdido
})

test('venda que falha sempre vai para as mortas depois de cinco tentativas', async () => {
  await redis.xAdd(VENDAS, '*', { lote: 'vaso', pessoa: 'bia', centavos: '2000' })
  const parar = new AbortController()
  let tentativas = 0
  const falhar = async () => {
    tentativas++
    throw new Error('cartão ilegível')
  }
  const turno = vendasEmStream(redis, { consumidor: 'caixa-1', paradaApos: 20 }).atender(falhar, parar.signal)
  while (!(await redis.xLen(MORTAS))) await esperar(20)
  parar.abort()
  await turno
  assert.equal(tentativas, 5)
  assert.equal(await redis.xLen(VENDAS), 0)
})
```

O primeiro teste é o acidente de propósito: o caixa 1 cobra e nunca confirma. O caixa 2 assume e cobra com a mesma chave.

> [!nao] Confirmar antes de cobrar
>
> Parece mais limpo tirar a venda da fila e só então trabalhar. Se o programa cair no meio, ela já não está em lugar nenhum, e ninguém descobre. Confirme **sempre por último**.

> [!atencao] Pub/Sub não serve aqui
>
> No Pub/Sub, quem não está ouvindo perde a mensagem para sempre. Para a tela, que se atualiza no próximo lance, tudo bem. Para dinheiro, use stream.
