> [!definicao]
>
> **Propagar** é entregar a quem vem depois o número da história e o número do trecho atual. O padrão da W3C guarda os dois num texto curto chamado `traceparent`. Sem ele, cada programa começa uma história nova.

> [!analogia] A corrida de revezamento
>
> O corredor entrega o bastão, e a equipe segue com o mesmo número nas costas. Se o bastão cai na troca, o segundo corredor até corre, mas ninguém sabe de que equipe ele é. As trocas são os lugares onde **se perde a corrida**.

```animacao
troca-do-bastao-opentelemetry
```

## O bastão

```text
traceparent: 00-c7af23ef27de18c3889113e808e63b2f-deb6d1c6fd2c8557-01
             │  │                                │                └ foi sorteado para guardar?
             │  └ a história                     └ o trecho que chamou
             └ versão do formato
```

## Por HTTP, de graça

`HttpInstrumentation` cuida de quem recebe, e `UndiciInstrumentation`, do `fetch`. O balcão só chama os vizinhos:

```ts servicos/src/balcao.ts
import { randomUUID } from 'node:crypto'
import { publicar } from './comum/fila.ts'
import { chamar, servir } from './comum/http.ts'
import { anotar, contarPedido, registrar } from './comum/sinais.ts'
import { fazerPedido, type Portas } from './nucleo/pedido.ts'

const portas: Portas = {
  orcar: async (flores) => (await chamar('http://precos:3000/orcamento', { flores })).centavos,
  reservar: async (id, flores) => (await chamar('http://estoque:3000/reservar', { id, flores })).reservado,
  soltar: async (id) => void (await chamar('http://estoque:3000/soltar', { id })),
  cobrar: async (id, centavos) => (await chamar('http://pagamento:3000/cobrar', { id, centavos })).pago,
  mandarMontar: (pedido) => publicar('montar', pedido),
}

servir({
  'POST /pedidos': async ({ flores, bairro, cliente, sonda = false }) => {
    const pedido = { id: randomUUID(), flores, bairro }
    anotar({
      'floricultura.pedido': pedido.id,
      'floricultura.tipos_de_flor': flores.length,
      'floricultura.sonda': sonda, // pedido de teste: o coletor guarda sempre
      'enduser.id': cliente,
    })
    try {
      const resposta = await fazerPedido(pedido, portas)
      contarPedido(resposta.situacao)
      registrar('info', `pedido ${resposta.situacao}`, { pedido: pedido.id, bairro })
      return { pedido: pedido.id, ...resposta }
    } catch (erro) {
      contarPedido('erro')
      throw erro
    }
  },
})
```

As quatro chamadas ficam em `portas`, e o núcleo nem sabe que são chamadas de rede.

## Pela fila, com as nossas mãos

```ts servicos/src/comum/fila.ts
import { context, propagation, SpanKind, SpanStatusCode, trace } from '@opentelemetry/api'
import { connect } from 'amqplib'

const rastreador = trace.getTracer('floricultura.fila')
const conexao = await connect(process.env.FILA ?? 'amqp://fila', { noDelay: true }) // sem isto, uma mensagem em cada cinco espera 40 ms à toa
conexao.on('close', () => process.exit(1)) // o compose liga de novo
const canal = await conexao.createConfirmChannel()
await canal.prefetch(10)

export async function publicar(fila: string, corpo: unknown) {
  await canal.assertQueue(fila, { durable: true })
  await rastreador.startActiveSpan(`publicar ${fila}`, { kind: SpanKind.PRODUCER }, async (trecho) => {
    const headers = {}
    propagation.inject(context.active(), headers) // escreve "traceparent" no envelope
    canal.sendToQueue(fila, Buffer.from(JSON.stringify(corpo)), { headers, persistent: true, timestamp: Date.now() })
    await canal.waitForConfirms().finally(() => trecho.end())
  })
}

export async function consumir(fila: string, tratar: (corpo: any) => Promise<void>) {
  await canal.assertQueue(fila, { durable: true })
  await canal.consume(fila, async (mensagem) => {
    if (!mensagem) return process.exit(1)
    const origem = propagation.extract(context.active(), mensagem.properties.headers) // lê o envelope
    const espera = Date.now() - mensagem.properties.timestamp
    const opcoes = { kind: SpanKind.CONSUMER, attributes: { 'floricultura.espera_ms': espera } }
    await rastreador.startActiveSpan(`tratar ${fila}`, opcoes, origem, async (trecho) => {
      try {
        await tratar(JSON.parse(mensagem.content.toString()))
        canal.ack(mensagem)
      } catch (erro) {
        trecho.setStatus({ code: SpanStatusCode.ERROR, message: (erro as Error).message })
        canal.nack(mensagem, false, false)
      } finally {
        trecho.end()
      }
    })
  })
}
```

- **`inject`** escreve o `traceparent` nos cabeçalhos da mensagem, e não no corpo. O corpo é do negócio.
- **`extract`** lê o cabeçalho do outro lado, e o trecho novo nasce como filho daquele.
- **`PRODUCER` e `CONSUMER`** dizem às ferramentas que existe uma espera entre os dois.
- **`floricultura.espera_ms`** guarda quanto a mensagem ficou parada. É a diferença entre “a montagem é lenta” e “a montagem está atolada”.

Existe um pacote pronto para isso, o `instrumentation-amqplib`. Fizemos à mão porque são quatro linhas, e porque a mesma ideia serve para o que não tem pacote: uma tabela usada como fila, um arquivo, um e-mail.

## Quem trabalha depois da fila

```ts servicos/src/montagem.ts
import { setTimeout as dormir } from 'node:timers/promises'
import { consumir, publicar } from './comum/fila.ts'
import { servir } from './comum/http.ts'
import { passo } from './comum/sinais.ts'

servir({})
await consumir('montar', async (pedido) => {
  await passo('amarrar o buquê', { 'floricultura.pedido': pedido.id }, () => dormir(40))
  await publicar('entregar', pedido)
})
```

```ts servicos/src/entrega.ts
import { setTimeout as dormir } from 'node:timers/promises'
import { consumir } from './comum/fila.ts'
import { servir } from './comum/http.ts'
import { registrar } from './comum/sinais.ts'

servir({})
await consumir('entregar', async (pedido) => {
  await dormir(25)
  registrar('info', 'saiu para entrega', { pedido: pedido.id, bairro: pedido.bairro })
})
```

`montagem` recebe e publica dentro do mesmo trecho. Por isso a entrega aparece pendurada nela, sem nenhum código a mais.

## Os outros três

```ts servicos/src/precos.ts
import { chamar, servir } from './comum/http.ts'
import { passo } from './comum/sinais.ts'
import { orcar } from './nucleo/orcamento.ts'
import type { Flor } from './nucleo/pedido.ts'

const frescor = (tipos: string[]) => chamar(`http://estoque:3000/frescor?tipos=${tipos.join(',')}`)

servir({
  'POST /orcamento': async ({ flores }: { flores: Flor[] }) => {
    const tipos = flores.map((flor) => flor.tipo)
    const dias = await passo('descobrir frescor', { 'floricultura.tipos_de_flor': tipos.length }, async () => {
      if (process.env.UM_A_UM !== 'sim') return frescor(tipos)
      const resultado = {} // como era antes: uma pergunta por flor, em fila
      for (const tipo of tipos) Object.assign(resultado, await frescor([tipo]))
      return resultado
    })
    return { centavos: orcar(flores, dias) }
  },
})
```

```ts servicos/src/estoque.ts
import { setTimeout as dormir } from 'node:timers/promises'
import { servir } from './comum/http.ts'

const reservas = new Map<string, unknown>()
servir({
  'GET /frescor': async (_, url) => {
    await dormir(20) // a consulta ao banco, de mentira
    const tipos = url.searchParams.get('tipos')!.split(',')
    return Object.fromEntries(tipos.map((tipo) => [tipo, tipo.length % 4]))
  },
  'POST /reservar': async ({ id, flores }) => {
    await dormir(15)
    if (flores.some((flor: { quantidade: number }) => flor.quantidade > 100)) return { reservado: false }
    reservas.set(id, flores)
    setTimeout(() => reservas.delete(id), 60_000).unref()
    return { reservado: true }
  },
  'POST /soltar': ({ id }) => ({ solto: reservas.delete(id) }),
})
```

```ts servicos/src/pagamento.ts
import { setTimeout as dormir } from 'node:timers/promises'
import { servir } from './comum/http.ts'
import { passo } from './comum/sinais.ts'

const FALHA = Number(process.env.FALHA ?? 0), DEMORA = Number(process.env.DEMORA ?? 0) // só no treino
servir({
  'POST /cobrar': ({ centavos }) =>
    passo('falar com a operadora', { 'floricultura.centavos': centavos }, async () => {
      await dormir(Math.random() < DEMORA ? 900 : 30)
      if (Math.random() < FALHA) throw new Error('operadora desligou no meio')
      return { pago: centavos < 100_000 }
    }),
})
```

`UM_A_UM`, `FALHA` e `DEMORA` são defeitos que nós ligamos, para ter o que investigar.

> [!nao] Aceitar o cabeçalho de qualquer um
>
> Quem chama o balcão pode mandar o próprio `traceparent`, e o nosso teste usa isso. Numa API aberta ao público, um estranho poderia forçar a guarda de todos os pedidos dele. Na borda, **descarte** o cabeçalho que vem de fora.

> [!atencao] Uma mensagem, várias histórias
>
> Se um programa junta cem mensagens e trata todas de uma vez, o trecho não pode ter cem pais. Nesse caso, use **ligações** (links): o lote ganha a própria história e aponta para as cem.
