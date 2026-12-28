> [!definicao]
>
> Um **fluxo** é uma árvore de tarefas. No topo fica a última a acontecer, e nas pontas, as primeiras. Cada tarefa espera as que estão penduradas nela.

> [!analogia] O casamento e os convidados
>
> O bolo só é cortado quando **todos** chegaram. Cada convidado, por sua vez, precisou se vestir, e antes disso, tomar banho. Quem organiza não liga para ninguém perguntando do banho: espera a sala encher.

```animacao
bolo-do-casamento-bullmq
```

## A árvore de um lote

```text
fechar o lote
├── entregar nota 1
│   └── autorizar nota 1
│       └── assinar nota 1        ← começa por aqui
├── entregar nota 2
│   └── autorizar nota 2
│       └── assinar nota 2
└── …
```

Lê-se de baixo para cima. A nota 2 pode terminar antes da 1, e ninguém se importa. Só o fechamento precisa de todas.

## Por que quatro filas?

| Fila | O que gasta | Ritmo |
| --- | --- | --- |
| `assinatura` | Processador | Quantas a máquina aguentar |
| `autorizacao` | Espera pela Secretaria | O limite que ela impõe |
| `entrega` | Espera pelo e-mail | Outro limite |
| `lotes` | Quase nada | Sem pressa |

Numa fila só, o limite da Secretaria seguraria até as assinaturas, que não têm nada com isso.

## O adaptador

```ts src/infra/esteira-no-bullmq.ts
import { FlowProducer, Queue, type DefaultJobOptions, type FlowJob } from 'bullmq'
import type { Esteira } from '../aplicacao/portas.ts'

export const POSTOS = ['assinatura', 'autorizacao', 'entrega', 'lotes'] as const
export type Posto = (typeof POSTOS)[number]
export type Morta = { posto: Posto; job: string; motivo: string }

const padrao: DefaultJobOptions = {
  attempts: 6,
  // 1 s, 2 s, 4 s, 8 s, 16 s, com sorteio: sem ele, as notas que falharam juntas voltariam juntas.
  backoff: { type: 'exponential', delay: 1_000, jitter: 0.5 },
  removeOnComplete: true, // o resultado está no arquivo; o Redis guarda só o que falta fazer
  removeOnFail: false,
}

export function esteiraNoBullmq(url: string, prefix = 'fabrica', opcoes: DefaultJobOptions = {}) {
  // Quem produz não espera para sempre: com o Redis fora, o pedido falha logo e o lote fica no arquivo.
  const connection = { url, enableOfflineQueue: false, maxRetriesPerRequest: 1 }
  const opts = { ...padrao, ...opcoes }
  const fluxos = new FlowProducer({ connection, prefix })
  const filas = Object.fromEntries(POSTOS.map((p) => [p, new Queue(p, { connection, prefix })])) as Record<Posto, Queue>
  const mortas = new Queue<Morta>('mortas', { connection, prefix })
  const reclamar = (erro: Error) => console.error('Redis:', erro.message)
  fluxos.on('error', reclamar)
  for (const fila of [mortas, ...Object.values(filas)]) fila.on('error', reclamar)
  const tudo = [fluxos, mortas, ...Object.values(filas)]

  const passo = (posto: Posto, id: string, priority: number, children: FlowJob[] = []): FlowJob => ({
    queueName: posto, name: posto, data: { id }, children, opts: { ...opts, jobId: `${posto}-${id}`, priority },
  })

  return {
    filas,
    mortas,
    pronta: () => Promise.all(tudo.map((peca) => peca.waitUntilReady())),

    /** Cada passo só começa quando o de dentro termina. O lote espera todas as entregas. */
    async enviar(lote, notas) {
      await fluxos.add(
        passo('lotes', lote, 1, notas.map(({ id, senha }) =>
          passo('entrega', id, senha, [passo('autorizacao', id, senha, [passo('assinatura', id, senha)])]),
        )),
      )
    },

    tem: async (lote) => (await filas.lotes.getJob(`lotes-${lote}`)) !== undefined,

    /** Uma pessoa olhou, consertou a causa e mandou tentar de novo. O resto do fluxo continua dali. */
    async ressuscitar(id: string) {
      const morta = await mortas.getJob(id)
      if (!morta) return false
      const job = await filas[morta.data.posto].getJob(morta.data.job)
      if ((await job?.getState()) === 'failed') await job!.retry('failed', { resetAttemptsMade: true })
      await morta.remove()
      return true
    },
    fechar: () => Promise.all(tudo.map((peca) => peca.close())),
  } satisfies Esteira & Record<string, unknown>
}
export type EsteiraNoBullmq = ReturnType<typeof esteiraNoBullmq>
```

- **`fluxos.add`** grava a árvore inteira numa operação só. Uma queda no meio não deixa meio lote na esteira.
- **`jobId`** é escolhido por nós. Mandar o mesmo lote duas vezes encontra as tarefas que já existem.
- **`attempts` e `backoff`**: seis tentativas, com espera que dobra. O `jitter` sorteia um pouco o tempo.
- **`enableOfflineQueue: false`**: com o Redis fora do ar, o balcão recebe o erro na hora, em vez de prender a pessoa.
- **`removeOnFail: false`**: tarefa que falhou de vez fica guardada, para alguém olhar.

## A assinatura

```ts src/infra/assinador-rsa.ts
import { createPrivateKey, sign } from 'node:crypto'
import { promisify } from 'node:util'
import type { Assinador } from '../aplicacao/portas.ts'

const assinarForaDaLinha = promisify(sign)

/** Com retorno por promessa, a conta roda numa thread de apoio e o programa segue livre. */
export function assinadorRsa(pem: string): Assinador {
  const chave = createPrivateKey(pem)
  return {
    assinar: async (texto) => (await assinarForaDaLinha('sha256', Buffer.from(texto), chave)).toString('base64'),
  }
}
```

Assinar é uma conta pesada, feita com a **chave privada**, que só a fábrica tem. Qualquer um confere com a chave pública. A forma com promessa faz a conta em threads de apoio, e o programa continua atendendo. A diferença está [na medição](/conceitos/notas-fiscais-com-bullmq-desempenho).

## O balcão

```ts src/http/servidor.ts
import { createServer, type ServerResponse } from 'node:http'
import { text } from 'node:stream/consumers'
import type { Fabrica } from '../aplicacao/fabrica.ts'
import { RegraQuebrada } from '../dominio/nota.ts'
import type { EsteiraNoBullmq } from '../infra/esteira-no-bullmq.ts'

function json(res: ServerResponse, status: number, corpo: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(corpo))
}

export function criarServidor(fabrica: Fabrica, { filas, mortas, ressuscitar }: EsteiraNoBullmq) {
  return createServer(async (req, res) => {
    const [, area, id] = (req.url ?? '/').split('?')[0].split('/').map(decodeURIComponent)
    try {
      switch (`${req.method} ${area}`) {
        case 'PUT lotes': {
          if (Number(req.headers['content-length'] ?? Infinity) > 500_000) throw new RegraQuebrada('lote')
          const { empresa, notas } = JSON.parse(await text(req))
          await fabrica.receber(id, String(empresa), notas)
          return json(res, 202, fabrica.resumo(id)) // recebido, e ainda não feito
        }
        case 'GET lotes':
          return json(res, 200, fabrica.resumo(id))
        case 'GET mortas':
          return json(res, 200, (await mortas.getJobs(['waiting'], 0, 99)).map((m) => ({ id: m.id, ...m.data })))
        case 'POST mortas':
          return (await ressuscitar(id)) ? json(res, 202, {}) : json(res, 404, { erro: 'Isso não existe' })
        case 'GET filas': {
          const contar = Object.entries(filas).map(async ([posto, fila]) => [posto, await fila.getJobCounts('prioritized', 'active', 'delayed', 'waiting-children', 'failed')])
          return json(res, 200, Object.fromEntries(await Promise.all(contar)))
        }
        default:
          return json(res, 404, { erro: 'Endereço não encontrado' })
      }
    } catch (erro) {
      if (erro instanceof RegraQuebrada) return json(res, erro.motivo === 'inexistente' ? 404 : 400, { erro: erro.message })
      if (erro instanceof SyntaxError) return json(res, 400, { erro: 'O corpo não é JSON' })
      console.error(erro)
      json(res, 500, { erro: 'Erro interno' })
    }
  })
}
```

A resposta do `PUT` é **202**: "recebi, e ainda não fiz". O código do lote vem de quem pede. Se a internet cair e o pedido se repetir, é o mesmo lote.

O endereço `/filas` mostra quantas tarefas há em cada situação. É a primeira coisa a olhar quando alguém disser "está lento".

## O teste do caminho inteiro

```ts testes/fluxo.test.ts
import assert from 'node:assert/strict'
import { verify } from 'node:crypto'
import { test } from 'node:test'
import { textoDaNota } from '../src/dominio/nota.ts'
import { ate, chaves, ligar, rascunhos } from './base.ts'

test('um lote atravessa a fábrica: assina, autoriza, entrega e fecha', async () => {
  const f = await ligar()
  const notas = rascunhos(20)
  notas[4].cliente = '00000000000000' // a Secretaria recusa este
  assert.equal((await f.mandar('l1', 'padaria', notas)).status, 202)
  await ate(async () => (await f.pedir('/lotes/l1')).fechado)

  const { total, entregues, recusadas } = await f.pedir('/lotes/l1')
  assert.deepEqual({ total, entregues, recusadas }, { total: 20, entregues: 19, recusadas: [{ numero: 5, motivo: 'Cliente bloqueado' }] })
  assert.equal(f.estado.correio.get('lote-l1'), 'Lote l1: 19 de 20 entregues, 1 recusadas')
  const nota = f.arquivo.nota('padaria-1')!
  assert.ok(verify('sha256', Buffer.from(textoDaNota(nota)), chaves.publicKey, Buffer.from(nota.assinatura!, 'base64')))
  await f.fim()
})

test('o mesmo lote, mandado duas vezes, gera as notas uma vez', async () => {
  const f = await ligar()
  await Promise.all([f.mandar('l1', 'padaria', rascunhos(30)), f.mandar('l1', 'padaria', rascunhos(30)), f.mandar('l2', 'padaria', rascunhos(5))])
  await ate(async () => (await f.pedir('/lotes/l1')).fechado && (await f.pedir('/lotes/l2')).fechado)
  assert.equal(f.estado.autorizacoes.size, 35)
  assert.ok(f.arquivo.nota('padaria-35') && !f.arquivo.nota('padaria-36')) // 1 a 35, sem buraco
  await f.fim()
})

test('a resposta se perde no caminho: tenta de novo e recebe o mesmo protocolo', async () => {
  const f = await ligar()
  f.estado.engolir.add('padaria-1')
  await f.mandar('l1', 'padaria', rascunhos(1))
  await ate(async () => (await f.pedir('/lotes/l1')).fechado)
  assert.equal(f.estado.repetidas, 1)
  assert.equal(f.arquivo.nota('padaria-1')!.protocolo, 'P1')
  await f.fim()
})
```

O segundo teste manda o mesmo lote duas vezes **ao mesmo tempo**, junto com outro da mesma empresa. As 35 notas saem numeradas de 1 a 35, sem buraco e sem repetição.

> [!nao] Encadear na mão
>
> Muita gente termina uma tarefa chamando `proximaFila.add()`. Funciona até o programa cair entre terminar e adicionar: a nota fica assinada, e ninguém a leva adiante. No fluxo, a passagem de um passo ao outro é feita pelo Redis, junto com o fim da tarefa.

> [!atencao] A árvore tem tamanho
>
> Mil notas viram 3.001 tarefas e uns 3 MB no Redis. Por isso o lote tem teto de mil. Para cem mil notas, divida em lotes e crie um fechamento dos fechamentos. Outro limite: cada tarefa tem **um** pai. Se um passo precisa servir a dois, o fluxo não desenha isso.
