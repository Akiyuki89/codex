> [!definicao]
>
> Numa fila, "rápido" tem dois sentidos. A **vazão** é quanto trabalho sai por segundo. A **espera** é quanto tempo cada cliente aguarda. Melhorar uma pode não mexer na outra, e por isso medimos as duas.

> [!analogia] O elevador do prédio
>
> O elevador leva 200 pessoas por hora, e isso não muda com a ordem da fila. Mas quem vai só ao primeiro andar, atrás de uma mudança inteira, acha que o prédio é lento. Deixar essa pessoa entrar primeiro **não gasta nada**, e muda o dia dela.

```animacao
elevador-do-predio-bullmq
```

## O rival

```ts carga/ingenua.ts
import { createPrivateKey, sign } from 'node:crypto'
import { Queue, Worker } from 'bullmq'

type Dados = { id: string; cliente: string; centavos: number }

/** Uma tarefa que faz tudo, sem limite, sem ordem justa, e com a nota inteira dentro da fila. */
export function ingenua(url: string, prefix: string, pem: string, base: string, concurrency: number) {
  const chave = createPrivateKey(pem)
  const fila = new Queue<Dados>('emitir', { connection: { url }, prefix })
  const mandar = async (caminho: string, chave: string, corpo: unknown) => {
    const res = await fetch(base + caminho, { method: 'POST', headers: { 'idempotency-key': chave }, body: JSON.stringify(corpo) })
    await res.text()
    if (!res.ok) throw new Error(`respondeu ${res.status}`)
  }
  const worker = new Worker<Dados>(
    'emitir',
    async ({ data }) => {
      const assinatura = sign('sha256', Buffer.from(JSON.stringify(data)), chave).toString('base64') // para o programa inteiro
      await mandar('/autorizar', data.id, { ...data, assinatura })
      await mandar('/correio', `nota-${data.id}`, { texto: 'autorizada' })
    },
    { connection: { url, maxRetriesPerRequest: null }, prefix, concurrency, autorun: false },
  )
  return {
    fila,
    trabalhar: () => void worker.run(),
    enviar: async (notas: Dados[]) => {
      for (const nota of notas) await fila.add('emitir', nota, { attempts: 6, backoff: 1_000 })
    },
    fechar: () => Promise.all([worker.close(), fila.close()]),
  }
}
```

Uma tarefa faz tudo, a assinatura trava o programa, e um 429 conta como falha.

## O programa de medição

```ts carga/carga.ts
import { createPrivateKey, randomUUID, sign } from 'node:crypto'
import { monitorEventLoopDelay, performance } from 'node:perf_hooks'
import { setTimeout as esperar } from 'node:timers/promises'
import { Redis } from 'ioredis'
import { criarFabrica } from '../src/aplicacao/fabrica.ts'
import { arquivoNoSqlite } from '../src/infra/arquivo-no-sqlite.ts'
import { assinadorRsa } from '../src/infra/assinador-rsa.ts'
import { esteiraNoBullmq } from '../src/infra/esteira-no-bullmq.ts'
import { ligarOperarios } from '../src/infra/operarios.ts'
import { correioHttp, secretariaHttp } from '../src/infra/vizinhos-http.ts'
import { chaves, rascunhos, redis } from '../testes/base.ts'
import { criarVizinhos } from '../testes/vizinhos.ts'
import { ingenua } from './ingenua.ts'

// A rede de farmácias manda 500 notas. Logo depois, a padaria manda 5.
const [GRANDE, PEQUENO, LIMITE] = [500, 5, 50]
const cliente = new Redis(redis)
const segundos = (inicio: number) => Number(((performance.now() - inicio) / 1_000).toFixed(1))

async function limpar(prefixo: string) {
  for await (const chaves of cliente.scanStream({ match: `${prefixo}*`, count: 1_000 })) if (chaves.length) await cliente.del(chaves)
}

async function rodada(ligar: (prefixo: string, base: string) => Promise<{ enviar(): Promise<unknown>; mortas(): Promise<number>; fechar(): Promise<unknown> }>) {
  const { servidor, estado } = criarVizinhos({ porSegundo: LIMITE, demora: 100 })
  await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto))
  const prefixo = `carga-${randomUUID()}`
  const { enviar, mortas, fechar } = await ligar(prefixo, `http://127.0.0.1:${(servidor.address() as { port: number }).port}`)
  const inicio = performance.now()
  let padaria: number | string = 'incompleta'
  const entregues = (empresa: string) => [...estado.correio.keys()].filter((k) => k.startsWith(`nota-${empresa}`)).length
  await enviar()
  let perdidas = 0
  while (entregues('farmacias') + entregues('padaria') + (perdidas = await mortas()) < GRANDE + PEQUENO) {
    if (typeof padaria === 'string' && entregues('padaria') === PEQUENO) padaria = segundos(inicio)
    await esperar(50)
  }
  if (entregues('padaria') === PEQUENO && typeof padaria === 'string') padaria = segundos(inicio)
  const linha = { 'padaria pronta (s)': padaria, 'tudo pronto (s)': segundos(inicio), 'broncas (429)': estado.recusasPorPressa, 'notas mortas': perdidas }
  await fechar()
  servidor.closeAllConnections()
  servidor.close()
  await limpar(prefixo)
  return linha
}

const comIngenua = (juntas: number) =>
  rodada(async (prefixo, base) => {
    const f = ingenua(redis, prefixo, chaves.privateKey, base, juntas)
    const notas = (empresa: string, n: number) => rascunhos(n).map((r, i) => ({ ...r, id: `${empresa}-${i + 1}` }))
    f.trabalhar()
    return { enviar: () => f.enviar([...notas('farmacias', GRANDE), ...notas('padaria', PEQUENO)]), mortas: () => f.fila.getFailedCount(), fechar: f.fechar }
  })

const comProjeto = (justa: boolean) =>
  rodada(async (prefixo, base) => {
    const arquivo = arquivoNoSqlite(':memory:', { farmacias: 'comum', padaria: 'comum' })
    const esteira = esteiraNoBullmq(redis, prefixo)
    await esteira.pronta()
    const enviar = justa ? esteira.enviar : (lote: string, notas: { id: string }[]) => esteira.enviar(lote, notas.map(({ id }) => ({ id, senha: 1 })))
    const fabrica = criarFabrica({ arquivo, esteira: { ...esteira, enviar }, assinador: assinadorRsa(chaves.privateKey), secretaria: secretariaHttp(base), correio: correioHttp(base) })
    const { desligar } = ligarOperarios(redis, fabrica, esteira, { porSegundo: LIMITE - 5, juntas: 20 }, prefixo)
    return {
      async enviar() {
        await fabrica.receber('grande', 'farmacias', rascunhos(GRANDE))
        await fabrica.receber('pequeno', 'padaria', rascunhos(PEQUENO))
      },
      mortas: () => esteira.mortas.getWaitingCount(),
      fechar: () => desligar().then(esteira.fechar),
    }
  })

console.table({
  'ingênua, uma por vez': await comIngenua(1),
  'ingênua, vinte juntas': await comIngenua(20),
  'o projeto, sem senha': await comProjeto(false),
  'o projeto': await comProjeto(true),
})

// Assinar 500 notas: quanto tempo o programa fica sem responder?
async function assinar(fazer: () => Promise<unknown>) {
  const atraso = monitorEventLoopDelay({ resolution: 1 })
  atraso.enable()
  await esperar(20)
  const inicio = performance.now()
  await fazer()
  const total = Math.round(performance.now() - inicio)
  await esperar(20)
  atraso.disable()
  return { 'total (ms)': total, 'maior pausa (ms)': Math.round(atraso.max / 1e6) }
}
const textos = Array.from({ length: 500 }, (_, i) => `nota ${i}`)
const chave = createPrivateKey(chaves.privateKey)
const pool = assinadorRsa(chaves.privateKey)
console.table({
  'na linha principal': await assinar(async () => textos.forEach((t) => sign('sha256', Buffer.from(t), chave))),
  'nas threads de apoio': await assinar(() => Promise.all(textos.map((t) => pool.assinar(t)))),
})

// Pôr mil notas na fila, e a memória que elas ocupam.
async function encher(fazer: () => Promise<unknown>) {
  const usada = async () => Number((await cliente.info('memory')).match(/used_memory:(\d+)/)![1])
  const antes = await usada()
  const inicio = performance.now()
  await fazer()
  const linha = { 'tempo (ms)': Math.round(performance.now() - inicio), 'memória (KB)': Math.round(((await usada()) - antes) / 1024) }
  await limpar('encher')
  return linha
}
const mil = rascunhos(1_000).map((r, i) => ({ ...r, id: `e-${i + 1}` }))
const { enviar, fechar } = ingenua(redis, 'encher', chaves.privateKey, '', 1) // sem trabalhar(): só enche
const esteira = esteiraNoBullmq(redis, 'encher')
await esteira.pronta()
console.table({
  'mil tarefas, uma a uma': await encher(() => enviar(mil)),
  'o projeto: 3001 tarefas num fluxo': await encher(() => esteira.enviar('l', mil.map(({ id }, i) => ({ id, senha: i + 1 })))),
})
await fechar()
await esteira.fechar()
await cliente.quit()
```

A Secretaria de mentira aceita 50 por segundo e leva 100 ms. A rede de farmácias manda 500 notas, e logo depois a padaria manda 5.

```bash
npm run carga
```

```text
┌───────────────────────┬────────────────────┬─────────────────┬───────────────┬──────────────┐
│ (index)               │ padaria pronta (s) │ tudo pronto (s) │ broncas (429) │ notas mortas │
├───────────────────────┼────────────────────┼─────────────────┼───────────────┼──────────────┤
│ ingênua, uma por vez  │ 51.9               │ 51.9            │ 0             │ 0            │
│ ingênua, vinte juntas │ 'incompleta'       │ 6.7             │ 1530          │ 105          │
│ o projeto, sem senha  │ 11.3               │ 11.3            │ 0             │ 0            │
│ o projeto             │ 0.2                │ 11.2            │ 0             │ 0            │
└───────────────────────┴────────────────────┴─────────────────┴───────────────┴──────────────┘
```

É a última de três rodadas parecidas, com BullMQ 6.9, Redis 8 num contêiner de 512 MB e Node.js 26, no mesmo computador de 16 processadores lógicos.

- **Uma por vez** é comportada e lenta: 10 por segundo, com a porta quase toda livre.
- **Vinte juntas** termina antes porque **desiste** de 105 notas. As tentativas são gastas brigando com o limite. Aqui, uma das mortas era da padaria, que ficou **sem** a nota. Nas outras rodadas morreram 105 e 138.
- **O projeto** leva 11 segundos, que é o tempo certo: 505 notas a 45 por segundo dão 11,2. Quem quiser menos precisa de um limite maior na Secretaria, e não de mais código.
- **A senha** não mudou o total. A padaria passou de 11,3 s para **0,2 s**, e a rede de farmácias não perdeu nada que se note.

## Assinar sem travar

```text
┌──────────────────────┬────────────┬──────────────────┐
│ (index)              │ total (ms) │ maior pausa (ms) │
├──────────────────────┼────────────┼──────────────────┤
│ na linha principal   │ 212        │ 214              │
│ nas threads de apoio │ 61         │ 3                │
└──────────────────────┴────────────┴──────────────────┘
```

São 500 assinaturas com chave de 2.048 bits. O Node.js tem **uma linha principal**, que atende tudo. Na primeira versão, ela ficou 214 ms sem responder a ninguém. Na segunda, a conta foi dividida entre quatro threads de apoio, e a maior pausa foi de 3 ms.

Com a chave de 3.072 bits que usamos na entrega, cada conta pesa mais. Não medimos essa.

## Pôr mil notas na fila

```text
┌───────────────────────────────────┬────────────┬──────────────┐
│ (index)                           │ tempo (ms) │ memória (KB) │
├───────────────────────────────────┼────────────┼──────────────┤
│ mil tarefas, uma a uma            │ 209        │ 526          │
│ o projeto: 3001 tarefas num fluxo │ 124        │ 2924         │
└───────────────────────────────────┴────────────┴──────────────┘
```

O fluxo manda o triplo de tarefas em quase metade do tempo, porque vai tudo numa viagem só ao Redis. A **memória piorou**: mais de cinco vezes. São três tarefas por nota e as ligações entre elas. Com lotes de mil e tarefas prontas apagadas, isso não preocupa. Com milhões de notas pendentes, preocuparia.

> [!nao] Aumentar a concorrência para ir mais rápido
>
> O gargalo aqui é a porta da Secretaria. Pôr 200 no lugar de 20 só deixa mais gente parada na cancela. Antes de mexer, descubra quem segura a fila: o processador, o Redis ou o serviço de fora.

> [!atencao] A rede aqui é perfeita
>
> Tudo rodou no mesmo computador, com uma Secretaria que sempre leva 100 ms. Um serviço real tem dias de 5 segundos. Deixe um gráfico com a **idade da tarefa mais antiga**: é o número que o cliente sente.
