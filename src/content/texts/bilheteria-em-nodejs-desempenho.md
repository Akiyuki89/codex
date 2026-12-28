> [!definicao]
>
> **Medir desempenho** é fazer a mesma pergunta às duas versões, do mesmo jeito, na mesma máquina. Sem isso, otimização é palpite.

> [!analogia] O cronômetro e as duas pistas
>
> Para saber qual tênis é mais rápido, você corre a **mesma pista** com os dois. Se um dia correr na subida e no outro na descida, o cronômetro mede a ladeira. Aqui a pista é o mesmo teste, e os tênis são as peças trocadas.

```animacao
duas-pistas-node
```

## A versão ingênua

São as **mesmas regras**, com as peças que quase todo mundo escreve primeiro:

```ts carga/ingenua.ts
import { scryptSync } from 'node:crypto'
import { criarBilheteria } from '../src/aplicacao/bilheteria.ts'
import { criarServidor } from '../src/http/servidor.ts'
import { criarAoVivo } from '../src/infra/ao-vivo.ts'
import { assentosNoSqlite } from '../src/infra/assentos-sqlite.ts'
import { abrirBanco } from '../src/infra/banco.ts'

/** As mesmas regras com as peças que todo mundo escreve primeiro. */
export function montarIngenua(caminho: string) {
  const banco = abrirBanco(caminho)
  const assentos = assentosNoSqlite(banco) // um COMMIT por pedido
  const aoVivo = criarAoVivo()
  const mapa = {
    // lê o banco e monta o JSON a cada visita
    ler() {
      const corpo = Buffer.from(JSON.stringify(Object.fromEntries(assentos.todos().map((a) => [a.id, a.situacao]))))
      return { etiqueta: `"${Math.random()}"`, corpo, menor: corpo }
    },
  }
  const ingressos = {
    // assina na thread principal
    emitir: async (assento: string, cliente: string) => `${assento}.${scryptSync(assento + cliente, 'x', 24).toString('base64url')}`,
  }
  const pagamentos = { cobrar: async () => 'aprovado' as const }
  const bilheteria = criarBilheteria({ assentos, pagamentos, ingressos, avisos: aoVivo, agora: Date.now })
  return criarServidor({ bilheteria, mapa, aoVivo })
}
```

A arquitetura paga a conta neste ponto. Domínio, casos de uso e servidor HTTP são idênticos nas duas versões. Só muda o que está atrás das portas.

## Quem mede

Este programa sobe uma versão num processo separado e conta quanto tempo o servidor passa sem conseguir atender:

```ts carga/servidor.ts
import type { AddressInfo } from 'node:net'
import { monitorEventLoopDelay } from 'node:perf_hooks'
import { montar } from '../src/montar.ts'
import { montarIngenua } from './ingenua.ts'

const [, , versao, banco] = process.argv
const servidor =
  versao === 'ingenua'
    ? montarIngenua(banco)
    : montar({ banco, segredo: 'x', pagamentos: { cobrar: async () => 'aprovado' } }).servidor

const atraso = monitorEventLoopDelay({ resolution: 5 })
atraso.enable()
process.on('message', (pedido) => {
  if (pedido === 'zerar') atraso.reset()
  process.send!({ atraso: atraso.percentile(99) / 1e6 })
})
servidor.listen(0, '127.0.0.1', () => process.send!({ porta: (servidor.address() as AddressInfo).port }))
```

E este finge ser cem pessoas. Cada uma faz um novo pedido assim que recebe a resposta anterior:

```ts carga/carga.ts
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { Agent, request } from 'node:http'
import { join } from 'node:path'
import { performance } from 'node:perf_hooks'

const PESSOAS = 100
const pasta = mkdtempSync(join(process.argv[2] ?? '.', 'carga-'))

function pedir(porta: number, agent: Agent, metodo: string, path: string, corpo?: string) {
  return new Promise<{ status: number; bytes: number }>((resolve, reject) => {
    const req = request({ port: porta, host: '127.0.0.1', agent, method: metodo, path, headers: { 'accept-encoding': 'gzip' } }, (res) => {
      let bytes = 0
      res.on('data', (p) => (bytes += p.length)).on('end', () => resolve({ status: res.statusCode!, bytes }))
    })
    req.on('error', reject).end(corpo)
  })
}

/** Cem pessoas ao mesmo tempo, cada uma pede de novo assim que recebe. */
async function medir(total: number, pedido: (n: number) => ReturnType<typeof pedir>, esperado: number) {
  const tempos: number[] = []
  let n = 0
  let bytes = 0
  const inicio = performance.now()
  await Promise.all(
    Array.from({ length: PESSOAS }, async () => {
      while (n < total) {
        const antes = performance.now()
        const res = await pedido(n++)
        if (res.status !== esperado) throw new Error(`Veio ${res.status}`)
        bytes += res.bytes
        tempos.push(performance.now() - antes)
      }
    }),
  )
  const segundos = (performance.now() - inicio) / 1000
  tempos.sort((a, b) => a - b)
  return {
    'pedidos/s': Math.round(tempos.length / segundos),
    'p50 ms': +tempos[Math.floor(tempos.length * 0.5)].toFixed(1),
    'p99 ms': +tempos[Math.floor(tempos.length * 0.99)].toFixed(1),
    'KB por resposta': +(bytes / tempos.length / 1024).toFixed(1),
  }
}

const tabela: Record<string, object> = {}
for (const versao of ['ingenua', 'rapida']) {
  const filho = fork(new URL('./servidor.ts', import.meta.url), [versao, join(pasta, `${versao}.db`)])
  const [{ porta }] = await once(filho, 'message')
  const atraso = async (pedido: string) => (filho.send(pedido), (await once(filho, 'message'))[0].atraso as number)
  const agent = new Agent({ keepAlive: true, maxSockets: PESSOAS })
  const id = (n: number) => `F${1 + Math.floor(n / 100)}-${1 + (n % 100)}`
  const cliente = (n: number) => JSON.stringify({ cliente: `p${n}` })

  await medir(200, () => pedir(porta, agent, 'GET', '/mapa'), 200) // aquecimento
  tabela[`mapa, ${versao}`] = await medir(versao === 'ingenua' ? 1_000 : 20_000, () => pedir(porta, agent, 'GET', '/mapa'), 200)
  tabela[`reserva, ${versao}`] = await medir(4_000, (n) => pedir(porta, agent, 'POST', `/assentos/${id(n)}/reserva`, cliente(n)), 201)
  await atraso('zerar')
  const compra = await medir(400, (n) => pedir(porta, agent, 'POST', `/assentos/${id(n)}/compra`, cliente(n)), 201)
  tabela[`compra, ${versao}`] = { ...compra, 'fila parada p99 ms': +(await atraso('ler')).toFixed(1) }
  agent.destroy()
  filho.kill('SIGKILL')
}
console.table(tabela)
rmSync(pasta, { recursive: true })
```

```bash
npm run carga
```

## O resultado

Uma das três rodadas que fizemos, com Node.js 26 num computador com 16 processadores lógicos. As outras duas ficaram próximas.

```text
┌──────────────────┬───────────┬────────┬────────┬─────────────────┬────────────────────┐
│ (index)          │ pedidos/s │ p50 ms │ p99 ms │ KB por resposta │ fila parada p99 ms │
├──────────────────┼───────────┼────────┼────────┼─────────────────┼────────────────────┤
│ mapa, ingenua    │ 253       │ 391.2  │ 408.2  │ 81.7            │                    │
│ reserva, ingenua │ 2420      │ 36.1   │ 68.7   │ 0.1             │                    │
│ compra, ingenua  │ 43        │ 2300.6 │ 2487.7 │ 0.1             │ 2304.8             │
│ mapa, rapida     │ 25496     │ 3.7    │ 7.5    │ 12.1            │                    │
│ reserva, rapida  │ 21275     │ 4.5    │ 13.7   │ 0.1             │                    │
│ compra, rapida   │ 87        │ 1141.1 │ 1153.8 │ 0.1             │ 5.9                │
└──────────────────┴───────────┴────────┴────────┴─────────────────┴────────────────────┘
```

`p50` é o tempo da pessoa do meio da fila. `p99` é o de quem esperou quase mais que todos: 99 em cada 100 foram atendidas antes disso.

| O que mudou | Efeito |
| --- | --- |
| Mapa pronto na memória | Cerca de **100 vezes** mais mapas por segundo, com respostas quase 7 vezes menores |
| Gravação em lote | Cerca de **9 vezes** mais reservas por segundo |
| Assinatura em duas *threads* | O dobro de compras, e a fila parada caiu de **2,3 s para 6 ms** |

## A linha que mais importa

A compra só dobrou de velocidade, porque a conta do `scrypt` continua pesada e há duas *threads*. O ganho grande está na última coluna.

Na versão ingênua, enquanto alguém compra, **ninguém** abre o mapa por mais de dois segundos. Na rápida, o servidor continua respondendo em milissegundos, e só quem comprou espera pelo próprio ingresso.

> [!nao] Medir no processo do servidor
>
> Se o gerador de carga roda dentro do servidor, os dois brigam pela mesma *thread*, e você mede a briga. Por isso há um `fork`.

> [!atencao] Mais threads, mais compras?
>
> Até o número de núcleos livres, sim. Troque o `2` de `ingressosEmThreads` por `4` e rode de novo. Antes de aumentar, pergunte se precisa: cada *thread* custa memória, e aqui a espera é de quem já pagou, não de quem está na fila.
