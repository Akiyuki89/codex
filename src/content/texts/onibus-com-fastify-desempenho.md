> [!definicao]
>
> **Medir** é fazer as mesmas perguntas às duas versões, com os mesmos dados. Além da velocidade, medimos a **parada**: o maior tempo que o servidor passou sem conseguir atender ninguém.

> [!analogia] Duas mangueiras, o mesmo balde
>
> Para saber qual mangueira enche mais rápido, use o **mesmo balde** e a **mesma torneira**. Se trocar os dois juntos, você nunca saberá quem ajudou. Aqui trocamos as peças do servidor e mantemos o balde.

```animacao
duas-mangueiras-fastify
```

## As peças ingênuas

Usam as mesmas rotas, os mesmos schemas e as mesmas regras do domínio:

```ts carga/ingenua.ts
import type { ServerResponse } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import type { Coletor } from '../src/aplicacao/coletor.ts'
import { criarFrota } from '../src/dominio/frota.ts'
import type { Posicao } from '../src/dominio/posicao.ts'
import { criarApp } from '../src/http/app.ts'

/** As mesmas rotas e regras, com as peças que quase todo mundo escreve primeiro. */
export function montarIngenua(caminho: string, chave: string) {
  const banco = new DatabaseSync(caminho)
  banco.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    CREATE TABLE posicoes (onibus TEXT, linha TEXT, instante INTEGER, lat REAL, lon REAL, velocidade REAL, UNIQUE (onibus, instante));
    CREATE INDEX por_linha ON posicoes (linha, onibus, instante);
  `)
  const inserir = banco.prepare('INSERT OR IGNORE INTO posicoes VALUES (?, ?, ?, ?, ?, ?)')
  const naLinha = banco.prepare('SELECT onibus, linha, max(instante) AS instante, lat, lon, velocidade FROM posicoes WHERE linha = ? GROUP BY onibus')
  const trajeto = banco.prepare('SELECT * FROM posicoes WHERE onibus = ? AND instante >= ? AND instante < ? ORDER BY instante')

  const frota = criarFrota()
  const plateia = new Set<{ linha: string; res: ServerResponse }>()

  const coletor: Coletor = {
    naSala: 0,
    // Grava na hora, na thread que atende todo mundo, um COMMIT por pedido.
    receber(onibus, linha, leituras) {
      banco.exec('BEGIN')
      for (const l of leituras) {
        const p = { onibus, linha, ...l }
        if (frota.registrar(p, Date.now()) === 'descartada') continue
        inserir.run(onibus, linha, l.instante, l.lat, l.lon, l.velocidade)
        // Avisa cada pessoa a cada posição.
        for (const pessoa of plateia) if (pessoa.linha === linha) pessoa.res.write(`event: mudou\ndata: ${JSON.stringify([p])}\n\n`)
      }
      banco.exec('COMMIT')
      return { aceitas: leituras.length, descartadas: 0 }
    },
    fechar: async () => {},
  }

  return criarApp({
    chave,
    coletor,
    frota: { ...frota, naLinha: (linha) => naLinha.all(linha) as Posicao[] }, // pergunta ao banco a cada visita
    historico: { gravar: async () => {}, trajeto: (...busca) => [trajeto.all(...busca) as Posicao[]] }, // o dia inteiro de uma vez
    aoVivo: {
      mexeu() {},
      fechar() {},
      entrar(linha, res) {
        const pessoa = { linha, res }
        plateia.add(pessoa)
        res.writeHead(200, { 'content-type': 'text/event-stream' }).write('retry: 1000\n\n')
        res.on('close', () => plateia.delete(pessoa))
      },
    },
  })
}
```

Demos a ela o índice certo e o mesmo modo WAL. Comparar com uma versão sabotada não ensinaria nada.

## O passado e os medidores

Este processo prepara 3.000 ônibus e um dia inteiro de um deles, e responde às perguntas sobre memória, processador e paradas:

```ts carga/versao.ts
import type { AddressInfo } from 'node:net'
import { monitorEventLoopDelay, performance } from 'node:perf_hooks'
import { montar } from '../src/montar.ts'
import { montarIngenua } from './ingenua.ts'

const [, , versao, banco] = process.argv
const app = versao === 'ingênua' ? montarIngenua(banco, 'x') : await montar({ banco, chave: 'x' })

// O mesmo passado para as duas: 3.000 ônibus em 10 linhas e um dia inteiro de um deles, um ponto por segundo.
const agora = Date.now()
async function enviar(onibus: string, linha: string, inicio: number, quantas: number) {
  const leituras = Array.from({ length: quantas }, (_, i) => ({ instante: inicio + i * 1_000, lat: -23.55, lon: -46.63, velocidade: 30 }))
  const pedido = { method: 'POST', url: '/posicoes', headers: { 'x-chave': 'x' }, payload: { onibus, linha, leituras } } as const
  // A versão rápida recusa quando a sala enche. Faz como um aparelho faria: espera e tenta de novo.
  while ((await app.inject(pedido)).statusCode !== 202) await new Promise((ok) => setTimeout(ok, 50))
}
for (let i = 0; i < 3_000; i++) await enviar(`C-${i}`, String(i % 10), agora - 100_000, 20)
for (let s = 86_300; s > 0; s -= 100) await enviar('DIA', 'DIA', agora - s * 1_000, 100)
await new Promise((ok) => setTimeout(ok, 1_000))

const atraso = monitorEventLoopDelay({ resolution: 2 })
atraso.enable()
let cpu = process.cpuUsage()
let desde = performance.now()
process.on('message', (pedido) => {
  if (pedido === 'zerar') {
    atraso.reset()
    cpu = process.cpuUsage()
    desde = performance.now()
    return process.send!({})
  }
  const { user, system } = process.cpuUsage(cpu)
  process.send!({
    parada: atraso.max / 1e6,
    processador: (user + system) / 10 / (performance.now() - desde),
    memoria: process.resourceUsage().maxRSS / 1024,
  })
})
await app.listen({ port: 0, host: '127.0.0.1' })
process.send!({ porta: (app.server.address() as AddressInfo).port, agora })
```

## As quatro provas

```ts carga/carga.ts
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { Agent, request, type IncomingMessage } from 'node:http'
import { join } from 'node:path'
import { performance } from 'node:perf_hooks'
import { setTimeout as esperar } from 'node:timers/promises'

const SEGUNDOS = 4
const pasta = mkdtempSync(join(process.argv[2] ?? '.', 'carga-'))
const tabela: Record<string, object> = {}

for (const versao of ['ingênua', 'rápida']) {
  const filho = fork(new URL('./versao.ts', import.meta.url), [versao, join(pasta, `${versao}.db`)])
  filho.once('exit', (codigo) => codigo && process.exit(codigo))
  const [{ porta, agora }] = await once(filho, 'message')
  const perguntar = async (o: string) => (filho.send(o), (await once(filho, 'message'))[0])
  const agent = new Agent({ keepAlive: true })

  const abrir = (path: string, corpo?: string) =>
    new Promise<IncomingMessage>((ok, falhou) => {
      const headers = { 'x-chave': 'x', 'content-type': 'application/json' }
      request({ host: '127.0.0.1', port: porta, agent, path, headers, method: corpo ? 'POST' : 'GET' }, ok).on('error', falhou).end(corpo)
    })
  async function pedir(path: string, corpo?: string) {
    const res = await abrir(path, corpo)
    if (res.statusCode! >= 300) throw new Error(`${path}: ${res.statusCode}`)
    let bytes = 0
    for await (const pedaco of res) bytes += pedaco.length
    return bytes
  }
  /** Muitos ao mesmo tempo, cada um pede de novo assim que recebe. */
  async function martelar(pessoas: number, fazer: () => Promise<unknown>) {
    const tempos: number[] = []
    const inicio = performance.now()
    const fim = inicio + SEGUNDOS * 1_000
    await Promise.all(Array.from({ length: pessoas }, async () => {
      for (let antes; (antes = performance.now()) < fim; tempos.push(performance.now() - antes)) await fazer()
    }))
    tempos.sort((a, b) => a - b)
    return { porSegundo: Math.round(tempos.length / ((performance.now() - inicio) / 1_000)), p99: tempos[Math.floor(tempos.length * 0.99)] }
  }
  let n = 0
  const posicao = (linha: string) => {
    const leituras = [{ instante: Date.now() + (++n % 1_000), lat: -23.55, lon: -46.63, velocidade: 30 }]
    return pedir('/posicoes', JSON.stringify({ onibus: `N-${n % 5_000}`, linha, leituras }))
  }

  // 1. Um dia inteiro de um ônibus: 86.300 pontos.
  const antes = await perguntar('zerar').then(() => perguntar('ler'))
  const bytes = await pedir(`/onibus/DIA/trajeto?de=${agora - 86_400_000}&ate=${agora}`)
  const trajeto = await perguntar('ler')
  if (bytes < 5e6) throw new Error(`Trajeto curto demais: ${bytes}`)

  // 2. O mapa de uma linha, com 300 ônibus.
  const mapa = await martelar(50, () => pedir(`/linhas/${++n % 10}/agora`))

  // 3. Trezentas pessoas olhando a mesma linha, que recebe 500 posições por segundo.
  const telas = await Promise.all(Array.from({ length: 300 }, () => abrir('/linhas/VIVA/ao-vivo')))
  for (const tela of telas) tela.resume()
  await perguntar('zerar')
  for (let i = 0; i < SEGUNDOS * 100; i++) await Promise.all([esperar(10), ...Array.from({ length: 5 }, () => posicao('VIVA'))])
  const aoVivo = await perguntar('ler')
  for (const tela of telas) tela.destroy()

  // 4. O máximo de posições que o servidor aceita, com 200 aparelhos insistindo.
  await perguntar('zerar')
  const coleta = await martelar(200, () => posicao('FORA'))
  const { parada } = await perguntar('ler')

  tabela[versao] = {
    'posições/s': coleta.porSegundo,
    'p99 ms': +coleta.p99.toFixed(1),
    'parada ms': +parada.toFixed(1),
    'mapas/s': mapa.porSegundo,
    'CPU ao vivo %': Math.round(aoVivo.processador),
    'dia: parada ms': +trajeto.parada.toFixed(1),
    'dia: memória MB': Math.round(trajeto.memoria - antes.memoria),
  }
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

Uma de três rodadas, com Node.js 26.13 e Fastify 5.12, num computador com 16 processadores lógicos que fazia outras tarefas ao mesmo tempo:

```text
┌─────────┬────────────┬────────┬───────────┬─────────┬───────────────┬────────────────┬─────────────────┐
│ (index) │ posições/s │ p99 ms │ parada ms │ mapas/s │ CPU ao vivo % │ dia: parada ms │ dia: memória MB │
├─────────┼────────────┼────────┼───────────┼─────────┼───────────────┼────────────────┼─────────────────┤
│ ingênua │ 9800       │ 70.5   │ 80.7      │ 713     │ 67            │ 199.8          │ 97              │
│ rápida  │ 34433      │ 11.6   │ 9.4       │ 10483   │ 7             │ 5.4            │ 7               │
└─────────┴────────────┴────────┴───────────┴─────────┴───────────────┴────────────────┴─────────────────┘
```

Nas outras rodadas, a coleta ingênua ficou entre 4.500 e 10.000, e a rápida entre 26.000 e 35.000. O `p99` é o tempo que 99 em cada 100 pedidos não passaram.

| O que mudou | Efeito | Por quê |
| --- | --- | --- |
| Gravação em levas | De 2,6 a 7 vezes mais posições | Um `COMMIT` serve a milhares |
| Mapa na memória | Cerca de **15 vezes** mais mapas | A frota já sabe onde cada um está |
| Quadros ao vivo | Cerca de **um nono** do processador | 300 envios por segundo, e não 150 mil |
| Dia em páginas | Parada de 200 ms para **5 ms** | Lê mil pontos, solta, lê mais mil |

Medimos também o tamanho no disco, com um milhão de posições iguais em cada versão: **100 MB** na ingênua e **28 MB** na rápida. Texto repetido e índice extra pesam.

## A peça que ajudou menos

Será que a *thread* do disco era necessária? Trocamos só ela, gravando a mesma leva na *thread* principal, em duas rodadas:

| | Posições por segundo | Maior parada |
| --- | --- | --- |
| Com a *thread* do disco | 26 a 35 mil | cerca de 10 ms, com uma rodada ruim de 60 ms |
| Sem ela | cerca de 31 mil | cerca de 25 ms |

A vazão ficou igual. Quem dá velocidade é a **leva**, e não a *thread*. O que ela compra é regularidade: o servidor não para enquanto o disco trabalha. Com levas maiores ou disco pior, a diferença cresce. Num projeto pequeno, você poderia deixá-la de fora.

> [!nao] Medir só o “por segundo”
>
> A versão ingênua ainda atendia milhares de pedidos por segundo com paradas de 80 ms. Quem olha só a média não vê que, a cada consulta de um dia, **todo mundo** esperava um quinto de segundo.

> [!atencao] O teto agora é outro
>
> Com cerca de 34 mil pedidos por segundo, o tempo vai quase todo para receber e interpretar HTTP. O próximo salto não é otimizar o banco: é mandar menos pedidos. Dez leituras por envio, no lugar de uma, e o mesmo servidor aceita muito mais posições.
