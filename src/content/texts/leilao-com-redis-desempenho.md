> [!definicao]
>
> **Medir** é fazer a mesma pergunta a cada versão, na mesma máquina e do mesmo jeito. Aqui há uma pergunta antes do cronômetro: **a resposta está certa?**

> [!analogia] A prova de matemática
>
> Quem entrega a prova em cinco minutos com todas as contas erradas não é o melhor da turma. Primeiro o professor corrige, e só depois compara o tempo. A versão “ler e gravar” é esse aluno: termina antes de todos e **erra tudo**.

```animacao
prova-de-matematica-redis
```

## As versões ingênuas

```ts carga/ingenua.ts
import { createClientPool, WatchError } from 'redis'
import type { Catalogo, Leiloes } from '../src/aplicacao/portas.ts'
import type { Redis } from '../src/infra/conexao.ts'

type SoLance = Pick<Leiloes, 'darLance'>
const minimo = (c: Record<string, string>) => (c.lider ? Number(c.valor) + Math.max(Number(c.passo), Math.ceil(Number(c.valor) / 20)) : Number(c.valor))

/** Lê, confere no Node.js e grava. Entre uma coisa e outra, alguém se mete. */
export const lerEGravar = (redis: Redis): SoLance => ({
  async darLance(id, pessoa, centavos) {
    const atual = await redis.hGetAll(`lote:${id}`)
    if (centavos < minimo(atual)) return { veredito: 'baixo', minimo: minimo(atual) }
    await redis.hSet(`lote:${id}`, { valor: centavos, lider: pessoa })
    await redis.hIncrBy(`lote:${id}`, 'lances', 1)
    return { veredito: 'aceito', minimo: minimo({ ...atual, valor: String(centavos), lider: pessoa }) }
  },
})

/** Correta, mas otimista: se alguém mexeu no lote, desiste e recomeça. */
export async function comWatch(url: string) {
  const conexoes = createClientPool({ url }, { maximum: 100 })
  await conexoes.connect()
  let recomecos = 0
  const leiloes: SoLance = {
    darLance: (id, pessoa, centavos) =>
      conexoes.execute(async (redis) => {
        for (;;) {
          await redis.watch(`lote:${id}`)
          const atual = await redis.hGetAll(`lote:${id}`)
          if (centavos < minimo(atual)) {
            await redis.unwatch()
            return { veredito: 'baixo', minimo: minimo(atual) }
          }
          try {
            await redis
              .multi()
              .hSet(`lote:${id}`, { valor: centavos, lider: pessoa, lances: Number(atual.lances) + 1 })
              .zAdd(`lote:${id}:ranking`, { score: centavos, value: pessoa })
              .xAdd(`lote:${id}:lances`, '*', { pessoa, centavos: String(centavos) })
              .exec()
            return { veredito: 'aceito', minimo: minimo({ ...atual, valor: String(centavos), lider: pessoa }) }
          } catch (erro) {
            if (!(erro instanceof WatchError)) throw erro
            recomecos++
          }
        }
      }),
  }
  return { leiloes, recomecos: () => recomecos, fechar: () => conexoes.close() }
}

/** O cache de todo dia: não achou, busca. Quando vence, todos não acham juntos. */
export const cacheComum = (redis: Redis, lento: Catalogo, fresco: number): Catalogo => ({
  async descrever(id) {
    const texto = await redis.get(`comum:${id}`)
    if (texto) return JSON.parse(texto)
    const dado = await lento.descrever(id)
    await redis.set(`comum:${id}`, JSON.stringify(dado), { expiration: { type: 'PX', value: fresco } })
    return dado
  },
})
```

A primeira lê e grava sem proteção. A segunda usa `WATCH`, que é correta: se alguém mexeu no lote, o Redis recusa a gravação e o programa recomeça. Ela precisa de **uma conexão por lance em andamento**, porque o `WATCH` pertence à conexão.

## O programa de medição

```ts carga/carga.ts
import { performance } from 'node:perf_hooks'
import { setTimeout as esperar } from 'node:timers/promises'
import type { Catalogo, Leiloes } from '../src/aplicacao/portas.ts'
import { catalogoComCache } from '../src/infra/catalogo-com-cache.ts'
import { conectar, instalarFuncoes } from '../src/infra/conexao.ts'
import { leiloesNoRedis } from '../src/infra/leiloes-no-redis.ts'
import { cacheComum, comWatch, lerEGravar } from './ingenua.ts'

const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379/14' // um banco só da medição: ele é esvaziado
const SEGUNDOS = 5
const redis = await conectar(url)
await instalarFuncoes(redis)
const rapida = leiloesNoRedis(redis, 1_000_000)

async function rodar(pessoas: number, fazer: (quem: number) => Promise<unknown>, pausa = 0) {
  const tempos: number[] = []
  const fim = performance.now() + SEGUNDOS * 1000
  const pessoa = async (quem: number) => {
    while (performance.now() < fim) {
      const inicio = performance.now()
      await fazer(quem)
      tempos.push(performance.now() - inicio)
      if (pausa) await esperar(pausa)
    }
  }
  await Promise.all(Array.from({ length: pessoas }, (_, i) => pessoa(i)))
  tempos.sort((a, b) => a - b)
  const p = (parte: number) => Number(tempos[Math.floor(tempos.length * parte)].toFixed(1))
  return { 'por segundo': Math.round(tempos.length / SEGUNDOS), 'p50 ms': p(0.5), 'p99 ms': p(0.99), 'pior ms': p(1 - 1 / tempos.length) }
}

/** Cem pessoas no mesmo lote. Cada uma oferece o mínimo que conhece. */
async function disputar(leiloes: Pick<Leiloes, 'darLance'>) {
  await redis.flushDb()
  await rapida.abrir({ id: 'x', inicial: 1, passo: 1, duracao: 600_000 })
  // Primeiro, a prova: trezentas pessoas com o mesmo lance. Só uma pode liderar.
  const juntas = await Promise.all(Array.from({ length: 300 }, (_, i) => leiloes.darLance('x', `q${i}`, 1)))
  const lideres = juntas.filter((r) => r.veredito === 'aceito').length

  let minimo = 2
  const medida = await rodar(100, async (quem) => {
    // O valor cresce 5% por lance: recomeça baixo antes de estourar o número.
    if (minimo > 1e12) await redis.hSet('lote:x', { valor: (minimo = 1), lider: '' })
    const resposta = await leiloes.darLance('x', `p${quem}`, minimo)
    minimo = resposta.minimo || minimo
  })
  return { 'líderes juntos': lideres, ...medida }
}

/** Trezentas pessoas abrem a mesma página, e o cache vence uma vez por segundo. */
async function abrirPagina(criar: (lento: Catalogo) => Catalogo) {
  await redis.flushDb()
  let idas = 0
  const lento = { descrever: async () => (idas++, await esperar(100), { titulo: 'Relógio', texto: 'De bolso' }) }
  const servidores = [criar(lento), criar(lento)]
  await servidores[0].descrever('x') // a primeira visita sempre espera; ela fica fora da conta
  const medida = await rodar(300, (quem) => servidores[quem % 2].descrever('x'), 5)
  return { ...medida, 'idas ao catálogo': idas }
}

const watch = await comWatch(url)
const disputa: Record<string, object> = {}
disputa['ler e gravar'] = await disputar(lerEGravar(redis))
disputa['WATCH'] = { ...(await disputar(watch.leiloes)), 'recomeços': watch.recomecos() }
disputa['função no Redis'] = await disputar(rapida)
await redis.configSet('appendonly', 'yes')
for (const modo of ['everysec', 'always']) {
  await redis.configSet('appendfsync', modo)
  await esperar(1_000)
  disputa[`função, AOF ${modo}`] = await disputar(rapida)
}
await redis.configSet({ appendonly: 'no', appendfsync: 'everysec' })
console.table(disputa)

console.table({
  'cache comum': await abrirPagina((lento) => cacheComum(redis, lento, 1_000)),
  'cache protegido': await abrirPagina((lento) => catalogoComCache(redis, lento, { fresco: 1_000 })),
})
await redis.flushDb()
await watch.fechar()
await redis.close()
```

```bash
npm run carga
```

## O resultado dos lances

Cem pessoas disputam o mesmo lote por cinco segundos em cada versão. É uma das cinco rodadas que fizemos, com Redis 8.10 em contêiner e Node.js 26, no mesmo computador de 16 processadores lógicos.

```text
┌──────────────────────┬────────────────┬─────────────┬────────┬────────┬─────────┬───────────┐
│ (index)              │ líderes juntos │ por segundo │ p50 ms │ p99 ms │ pior ms │ recomeços │
├──────────────────────┼────────────────┼─────────────┼────────┼────────┼─────────┼───────────┤
│ ler e gravar         │ 300            │ 108720      │ 1.1    │ 1.9    │ 3.1     │           │
│ WATCH                │ 1              │ 22802       │ 4      │ 11.3   │ 117.6   │ 9830      │
│ função no Redis      │ 1              │ 82718       │ 1.2    │ 2.1    │ 4.2     │           │
│ função, AOF everysec │ 1              │ 79919       │ 1.2    │ 2      │ 3.6     │           │
│ função, AOF always   │ 1              │ 49679       │ 1.9    │ 3.4    │ 8.2     │           │
└──────────────────────┴────────────────┴─────────────┴────────┴────────┴─────────┴───────────┘
```

`p50` é a espera da pessoa do meio da fila. `p99` é a de quem deu azar: 99 em cada 100 esperaram menos. “Líderes juntos” é quantas pessoas ouviram “você lidera” pelo mesmo preço. **Só o número 1 está certo.**

| Comparação | O que aconteceu |
| --- | --- |
| Função no lugar do `WATCH` | 3,6 vezes mais lances por segundo |
| Pior espera | De 118 ms para 4 ms |
| Conexões usadas | De 100 para 1 |

O `WATCH` faz três viagens por lance e, em cinco segundos, jogou fora quase dez mil tentativas. A função faz uma viagem e nunca recomeça.

Nas cinco rodadas, a função ficou entre 82 e 88 mil por segundo, e o `WATCH`, entre 17 e 28 mil.

## O preço de não perder nada

O Redis guarda tudo na memória. O **AOF** é o diário em disco que permite recuperar depois de uma queda.

- **`everysec`**: grava no disco uma vez por segundo. Pode perder até cerca de um segundo de lances. Nesta rodada quase não custou. Em outra, com o computador ocupado, custou um terço.
- **`always`**: só responde depois de gravar. Custou de 37% a 56%, conforme a rodada.

O `always` não ficou dezenas de vezes mais lento porque o Redis junta os pedidos que chegaram no mesmo instante e grava todos de uma vez.

## O resultado da vitrine

Trezentas pessoas abrem a mesma página sem parar, em dois servidores. A cópia vence a cada segundo, e o catálogo demora 100 ms.

```text
┌─────────────────┬─────────────┬────────┬────────┬─────────┬──────────────────┐
│ (index)         │ por segundo │ p50 ms │ p99 ms │ pior ms │ idas ao catálogo │
├─────────────────┼─────────────┼────────┼────────┼─────────┼──────────────────┤
│ cache comum     │ 45754       │ 0.8    │ 1.5    │ 102.6   │ 1201             │
│ cache protegido │ 53819       │ 0.4    │ 0.9    │ 1.9     │ 5                │
└─────────────────┴─────────────┴────────┴────────┴─────────┴──────────────────┘
```

Os pedidos por segundo quase não mudaram, e o `p99` também parece bom nos dois. O estrago do cache comum está nas duas últimas colunas: a cada vencimento, **300 pedidos** caem juntos no catálogo, e todas essas pessoas esperam. Se o catálogo fosse um banco já cansado, ele cairia.

> [!nao] Confiar em uma coluna
>
> Olhando só “por segundo”, a versão errada venceria a disputa e os dois caches empatariam. Escolha **antes** de medir qual número representa o que a pessoa sente.

> [!atencao] O que esta medição não mostra
>
> Tudo rodou no mesmo computador, e a rede quase não aparece. Com o Redis em outra máquina, cada viagem custa mais, e a vantagem de fazer **uma** em vez de três tende a crescer. Rode na sua estrutura antes de prometer um número.
