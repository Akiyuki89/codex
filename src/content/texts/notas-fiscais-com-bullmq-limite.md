> [!definicao]
>
> **Limite de velocidade** é o máximo de chamadas por segundo que um serviço aceita. Passou disso, ele responde **429**, "pedidos demais". Quem insiste pode até ser bloqueado.

> [!analogia] O pedágio da estrada
>
> Vinte carros chegam juntos à única cabine. Buzinar não abre a cancela. O guarda, lá atrás, solta **um carro de cada vez**, e ninguém para na frente da cabine. Se ela fechar para almoço, o guarda segura todos no posto, em vez de deixar cada motorista ir conferir.

```animacao
pedagio-da-estrada-bullmq
```

## Três respostas ruins, três reações

| O que aconteceu | O que significa | O que fazemos |
| --- | --- | --- |
| 422, com motivo | A nota foi recusada | Anotar e seguir. Não é erro |
| 429 ou 503 | O serviço pediu calma | Parar a **fila** pelo tempo pedido |
| 500, ou conexão cortada | Ninguém sabe o que houve | Tentar **esta nota** de novo, mais tarde |

## Falar com os vizinhos

```ts src/infra/vizinhos-http.ts
import { Calma, type Correio, type Secretaria } from '../aplicacao/portas.ts'

async function pedir(url: string, chave: string, corpo: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'idempotency-key': chave },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(5_000),
  })
  if (res.status === 429 || res.status === 503) {
    await res.body?.cancel()
    throw new Calma(Number(res.headers.get('retry-after') ?? 5) * 1_000)
  }
  if (!res.ok && res.status !== 422) throw new Error(`${new URL(url).pathname} respondeu ${res.status}`)
  return res.json()
}

export const secretariaHttp = (base: string): Secretaria => ({
  autorizar: ({ id, cliente, centavos, imposto, assinatura }) => pedir(`${base}/autorizar`, id, { id, cliente, centavos, imposto, assinatura }),
})
export const correioHttp = (base: string): Correio => ({
  mandar: async (chave, para, texto) => void (await pedir(`${base}/correio`, chave, { para, texto })),
})
```

O cabeçalho `retry-after` diz quantos segundos esperar. O adaptador o transforma no erro `Calma`, e termina ali o que a rede tem a dizer. A chave `idempotency-key` é o código da nota: a mesma nota, a mesma chave, o mesmo protocolo.

## Os operários

```ts src/infra/operarios.ts
import { UnrecoverableError, Worker, type WorkerOptions } from 'bullmq'
import type { Fabrica } from '../aplicacao/fabrica.ts'
import { Calma } from '../aplicacao/portas.ts'
import { RegraQuebrada } from '../dominio/nota.ts'
import type { EsteiraNoBullmq, Posto } from './esteira-no-bullmq.ts'

export type Ritmo = { porSegundo: number; juntas: number } & Partial<Pick<WorkerOptions, 'lockDuration' | 'stalledInterval'>>

export function ligarOperarios(url: string, fabrica: Fabrica, { mortas }: Pick<EsteiraNoBullmq, 'mortas'>, ritmo: Ritmo, prefix = 'fabrica') {
  const { porSegundo, juntas, ...trava } = ritmo

  function operario(posto: Posto, fazer: (id: string) => Promise<unknown>, opcoes: Partial<WorkerOptions>) {
    const worker = new Worker<{ id: string }>(
      posto,
      async (job) => {
        try {
          if (job.name === 'recolher') return await fabrica.recolher()
          await fazer(job.data.id)
        } catch (erro) {
          if (erro instanceof Calma) {
            // Para a fila toda pelo tempo pedido. Não conta como tentativa.
            await worker.rateLimit(erro.ms)
            throw Worker.RateLimitError()
          }
          throw erro instanceof RegraQuebrada ? new UnrecoverableError(erro.message) : erro
        }
      },
      {
        connection: { url, maxRetriesPerRequest: null }, // o operário espera o Redis voltar
        prefix,
        maxStalledCount: 2,
        ...trava,
        ...opcoes,
      },
    )
    worker.on('failed', (job, erro) => {
      if (!job?.finishedOn) return // ainda vai tentar de novo
      const morta = { posto, job: job.id!, motivo: erro.message }
      mortas.add('morta', morta, { jobId: `morta-${job.id}` }).catch((e) => console.error('Mortas:', e.message))
    })
    worker.on('error', (erro) => console.error(`${posto}:`, erro.message))
    return worker
  }

  const operarios = [
    operario('assinatura', fabrica.assinar, { concurrency: 4 }),
    operario('autorizacao', fabrica.autorizar, { concurrency: juntas, limiter: { max: porSegundo, duration: 1_000 } }),
    operario('entrega', fabrica.entregar, { concurrency: juntas, limiter: { max: 100, duration: 1_000 } }),
    operario('lotes', fabrica.fechar, { concurrency: 2 }),
  ]
  return {
    operarios,
    /** Para de pegar trabalho novo e espera terminar o que está na mão. */
    desligar: () => Promise.all(operarios.map((o) => o.close())),
  }
}
```

### O que olhar

1. **`limiter`** põe a contagem no Redis. Dois ou dez programas dividem os mesmos 20 por segundo.
2. **`worker.rateLimit(ms)`** fecha a cancela da fila inteira. O `RateLimitError` devolve a nota para a espera **sem contar tentativa**.
3. **`UnrecoverableError`** encerra na primeira vez. Se a nota não existe, tentar seis vezes não vai criá-la.
4. **`concurrency`** é quantas notas ficam na mão ao mesmo tempo. Quase todo o tempo é espera pela rede, e por isso vinte cabem com folga.
5. **`maxRetriesPerRequest: null`**: o balcão desiste logo quando o Redis some. O operário não tem ninguém esperando por ele, e aguarda a volta.

### Quantas juntas?

Há uma conta simples. Se a Secretaria leva 0,1 s e aceita 45 por segundo, é preciso ter `45 × 0,1 = 4,5` notas no ar para usar a porta inteira. Com uma por vez, o teto seria de 10 por segundo, por mais larga que fosse a porta. Vinte dá folga para os dias em que ela demora mais.

## Os testes

```ts testes/limite.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { montarOperarios } from '../src/montar.ts'
import { ate, ligar, rascunhos } from './base.ts'

test('Secretaria fora do ar: a fila espera, e nenhuma nota gasta tentativa', async () => {
  const f = await ligar()
  f.estado.foraDoAr = true
  await f.mandar('l1', 'padaria', rascunhos(10))
  await new Promise((r) => setTimeout(r, 2_500))
  const { autorizacao } = await f.pedir('/filas')
  assert.equal(autorizacao.failed + autorizacao.delayed, 0)
  f.estado.foraDoAr = false
  await ate(async () => (await f.pedir('/lotes/l1')).fechado)
  await f.fim()
})

test('o limite é respeitado, some quantos operários houver', async () => {
  const f = await ligar({ porSegundo: 40 }, 20)
  const outro = await montarOperarios(f.ajustes, { porSegundo: 20, juntas: 10 })
  await f.mandar('l1', 'padaria', rascunhos(60))
  await ate(async () => (await f.pedir('/lotes/l1')).fechado)
  assert.equal(f.estado.recusasPorPressa, 0)
  await outro.desligar()
  await f.fim()
})

test('a padaria não espera a rede de farmácias terminar', async () => {
  const f = await ligar({}, 50)
  const ordem: string[] = []
  f.estado.aoAutorizar = (id) => ordem.push(id.split('-')[0])
  await f.mandar('grande', 'farmacias', rascunhos(200))
  await f.mandar('pequeno', 'padaria', rascunhos(5))
  await ate(async () => (await f.pedir('/lotes/pequeno')).fechado)
  assert.ok(ordem.length < 120, `${ordem.length} notas autorizadas até a padaria terminar`)
  await f.fim()
})
```

O primeiro derruba a Secretaria por dois segundos e meio com dez notas na fila. Nenhuma falha e nenhuma vai para a espera de nova tentativa. O segundo liga **dois** programas de operários e confirma que, juntos, eles não passam do limite.

> [!nao] Tratar o serviço caído como erro da nota
>
> Com seis tentativas e uma queda de dez minutos, **todas** as notas da fila esgotam as tentativas e morrem. No dia seguinte, alguém ressuscita milhares na mão. Quando o problema é do serviço, pare a fila. A mesma ideia tem nome em outros lugares: [disjuntor](/conceitos/circuit-breaker).

> [!atencao] O limite anda em degraus
>
> O `limiter` conta por janela: 20 por segundo podem sair todas nos primeiros 100 ms. Se o serviço conta em outra janela, duas levas podem cair no mesmo segundo dele. Peça um pouco **menos** que o permitido. Na nossa medição, com teto de 50, pedimos 45 e não levamos nenhuma bronca.
