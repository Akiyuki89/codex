> [!definicao]
>
> Num **teste de carga**, um programa finge ser muita gente e mede o que acontece. Aqui, uma em cada dez pessoas desenha, com 60 pontos por segundo.

> [!analogia] A perua escolar
>
> Trinta crianças moram no mesmo bairro. Se cada mãe levar a sua de carro, são trinta carros na porta da escola às sete horas. A perua sai **num horário** e leva todas. Quem mora ao lado chegaria antes a pé. Mas a rua anda.

```animacao
perua-escolar-websocket
```

## A conta que assusta

Com 300 pessoas e 30 desenhando, chegam 1.800 pontos por segundo. Cada ponto vai para 300 telas: **540 mil envios por segundo**. Com 600 pessoas, seriam 2 milhões.

Com batidas, cada pessoa recebe 30 mensagens por segundo, com uma ou com cem desenhando. O tamanho cresce, a quantidade não.

## Os dois servidores

O primeiro é o que se encontra em quase todo tutorial:

```ts medir/ingenuo.ts
import { WebSocketServer } from 'ws'

/** O jeito dos tutoriais: chegou um ponto, repassa em JSON para todo mundo. */
const servidor = new WebSocketServer({ port: 0, host: '127.0.0.1' })
servidor.on('connection', (soquete) => {
  soquete.on('message', (dados) => {
    const ponto = JSON.parse(String(dados))
    for (const outro of servidor.clients) outro.send(JSON.stringify(ponto))
  })
})
servidor.on('listening', () => process.send!({ porta: (servidor.address() as { port: number }).port }))
process.on('message', () => {
  const represado = Math.max(0, ...[...servidor.clients].map((s) => s.bufferedAmount))
  process.send!({ cpu: process.cpuUsage(), represado })
})
```

```ts medir/projeto.ts
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { abrirServidor } from '../src/servidor/servidor.ts'

/** O nosso servidor, dentro de um processo que responde quanto gastou. */
const servidor = await abrirServidor({ diario: join(mkdtempSync(join(tmpdir(), 'quadro-')), 'diario') })
process.on('message', (pedido) => {
  if (pedido === 'derrubar') servidor.derrubar()
  process.send!({ cpu: process.cpuUsage(), represado: servidor.represado() })
})
process.send!({ porta: Number(new URL(servidor.endereco).port) })
```

## O programa que mede

```ts medir/medir.ts
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as esperar } from 'node:timers/promises'
import WebSocket from 'ws'
import { Sessao } from '../src/cliente/sessao.ts'
import { doCliente, lerDoServidor, type Operacao } from '../src/nucleo/mensagens.ts'

type Resposta = { cpu: NodeJS.CpuUsage; represado: number }
type Jeito = 'ingenuo' | 'projeto'
const SEGUNDOS = 8

async function subir(jeito: Jeito) {
  const filho = fork(`medir/${jeito}.ts`)
  const [{ porta }] = (await once(filho, 'message')) as [{ porta: number }]
  const perguntar = async (pedido = 'quanto?') => {
    filho.send(pedido)
    return ((await once(filho, 'message')) as [Resposta])[0]
  }
  return { endereco: `ws://127.0.0.1:${porta}`, perguntar, matar: () => filho.kill() }
}

/** Um em cada dez desenha, com 60 pontos por segundo. O resto só olha. */
async function carga(jeito: Jeito, pessoas: number, { porSegundo = 60, desenham = pessoas / 10, parada = false } = {}) {
  const servidor = await subir(jeito)
  let [mensagens, bytes] = [0, 0]
  const demoras: number[] = []
  const nascidos = new Map<string, number>()
  const chegou = (nome: string) => {
    const quando = nascidos.get(nome)
    if (quando) demoras.push(performance.now() - quando)
  }
  const soquetes = await Promise.all(Array.from({ length: pessoas }, async (_, i) => {
    const s = new WebSocket(servidor.endereco)
    await once(s, 'open')
    if (jeito === 'projeto') s.send(doCliente({ tipo: 'entrar', chave: crypto.randomUUID(), nome: `P${i}`, vistoAte: 0 }))
    s.on('message', (dados: Buffer) => {
      mensagens++
      bytes += dados.length
      if (i !== pessoas - 1) return // só um confere a demora, para a carga não pesar mais que o servidor
      if (jeito === 'ingenuo') {
        const { traco, n } = JSON.parse(String(dados))
        return chegou(`${traco}/${n}`)
      }
      const m = lerDoServidor(dados)
      if (m.tipo === 'feitas') for (const f of m.feitas) if (f.operacao.tipo === 'riscar') chegou(`${f.operacao.cor}/${f.numero}`)
    })
    return s
  }))
  await esperar(1000)
  if (parada) soquetes[pessoas - 2]!.pause() // este cliente para de ler, como um celular num túnel
  ;[mensagens, bytes] = [0, 0]
  const antes = await servidor.perguntar()
  const inicio = performance.now()
  const cada = jeito === 'ingenuo' ? 1 : Math.round(porSegundo / 30) // o projeto junta os pontos de 33 ms
  const relogios = soquetes.slice(0, desenham).map((s, i) => {
    let n = 0
    const passo = () => {
      const nome = `${i}/${++n}`
      nascidos.set(nome, performance.now())
      if (jeito === 'ingenuo') s.send(JSON.stringify({ traco: i, n, x: 1000 + n, y: 2000 - n, cor: '#1c5fa8', grossura: 12 }))
      else s.send(doCliente({ tipo: 'fazer', numero: n, operacao: { tipo: 'riscar', traco: 1, cor: i, grossura: 12, pontos: Array.from({ length: cada * 2 }, (_, k) => 1000 + ((n + k) % 1000)) } }))
    }
    return setInterval(passo, (1000 / porSegundo) * cada)
  })
  await esperar(SEGUNDOS * 1000)
  relogios.forEach(clearInterval)
  const depois = await servidor.perguntar()
  const segundos = (performance.now() - inicio) / 1000
  demoras.sort((a, b) => a - b)
  const resultado = {
    jeito,
    pessoas,
    msgsPorPessoaPorS: Math.round(mensagens / pessoas / segundos),
    KBporPessoaPorS: Number((bytes / 1024 / pessoas / segundos).toFixed(1)),
    cpuDoServidor: `${Math.round(((depois.cpu.user + depois.cpu.system - antes.cpu.user - antes.cpu.system) / 1e6 / segundos) * 100)}%`,
    p50ms: Math.round(demoras[demoras.length >> 1] ?? 0),
    p99ms: Math.round(demoras[Math.floor(demoras.length * 0.99)] ?? 0),
    represadoKB: Math.round(depois.represado / 1024),
  }
  for (const s of soquetes) s.terminate()
  servidor.matar()
  return resultado
}

const pontos = Array.from({ length: 200 }, (_, i) => 1000 + Math.round(Math.sin(i / 9) * 300) + i)
const traco: Operacao = { tipo: 'riscar', traco: 1, cor: 2, grossura: 12, pontos }
const emJson = pontos.filter((_, i) => i % 2).map((x, n) => JSON.stringify({ traco: 1, n, x, y: x, cor: '#1c5fa8', grossura: 12 }).length)
console.log(`um traço de 100 pontos: ${emJson.reduce((a, b) => a + b)} bytes em JSON, ponto a ponto; ${JSON.stringify(traco).length} em JSON, inteiro; ${doCliente({ tipo: 'fazer', numero: 1, operacao: traco }).length} em bytes`)

const tabela = []
for (const pessoas of [50, 150, 300]) for (const jeito of ['ingenuo', 'projeto'] as const) tabela.push(await carga(jeito, pessoas))
console.table(tabela)

console.log('um cliente parado entre 60 pessoas, 40 desenhando a 240 pontos por segundo')
const entupidos = []
for (const jeito of ['ingenuo', 'projeto'] as const) entupidos.push(await carga(jeito, 60, { desenham: 40, porSegundo: 240, parada: true }))
console.table(entupidos.map(({ jeito, represadoKB }) => ({ jeito, represadoKB })))

const servidor = await subir('projeto')
const turma = Array.from({ length: 300 }, (_, i) => new Sessao(servidor.endereco, crypto.randomUUID(), `P${i}`))
const emDia = async (vistoAte: number) => {
  while (!turma.every((s) => s.estado === 'ligado' && s.vistoAte >= vistoAte && !s.pendentes.length)) await esperar(5)
}
await emDia(0)
turma[0]!.fazer(traco)
await emDia(1)
await servidor.perguntar('derrubar')
await esperar(100)
const inicio = performance.now()
turma.forEach((s) => s.fazer({ tipo: 'apagar', autor: 9, traco: 9 }))
await emDia(301)
console.log(`300 pessoas caíram juntas: todas de volta, com o que fizeram, em ${Math.round(performance.now() - inicio + 100)} ms`)
turma.forEach((s) => s.encerrar())
servidor.matar()
```

```text npm run medir
um traço de 100 pontos: 6526 bytes em JSON, ponto a ponto; 994 em JSON, inteiro; 235 em bytes
┌─────────┬───────────┬─────────┬───────────────────┬─────────────────┬───────────────┬───────┬───────┬─────────────┐
│ (index) │ jeito     │ pessoas │ msgsPorPessoaPorS │ KBporPessoaPorS │ cpuDoServidor │ p50ms │ p99ms │ represadoKB │
├─────────┼───────────┼─────────┼───────────────────┼─────────────────┼───────────────┼───────┼───────┼─────────────┤
│ 0       │ 'ingenuo' │ 50      │ 310               │ 20.2            │ '8%'          │ 0     │ 1     │ 0           │
│ 1       │ 'projeto' │ 50      │ 30                │ 2.1             │ '3%'          │ 27    │ 34    │ 0           │
│ 2       │ 'ingenuo' │ 150     │ 926               │ 60.7            │ '43%'         │ 3     │ 8     │ 0           │
│ 3       │ 'projeto' │ 150     │ 30                │ 6               │ '6%'          │ 9     │ 35    │ 0           │
│ 4       │ 'ingenuo' │ 300     │ 1158              │ 76.3            │ '101%'        │ 2252  │ 6286  │ 0           │
│ 5       │ 'projeto' │ 300     │ 30                │ 12              │ '8%'          │ 32    │ 36    │ 0           │
└─────────┴───────────┴─────────┴───────────────────┴─────────────────┴───────────────┴───────┴───────┴─────────────┘
um cliente parado entre 60 pessoas, 40 desenhando a 240 pontos por segundo
┌─────────┬───────────┬─────────────┐
│ (index) │ jeito     │ represadoKB │
├─────────┼───────────┼─────────────┤
│ 0       │ 'ingenuo' │ 3862        │
│ 1       │ 'projeto' │ 0           │
└─────────┴───────────┴─────────────┘
300 pessoas caíram juntas: todas de volta, com o que fizeram, em 491 ms
```

`p50` é a demora da metade dos pontos. `p99` é a que só um em cada cem passa.

## O que a tabela conta

**Com 50 pessoas, o jeito simples ganha em demora.** O ponto chega em menos de um milissegundo. No nosso, ele espera a batida. Some até 33 ms que o cliente gasta juntando pontos, que esta medida não inclui. No papel dos outros, ninguém percebe. No próprio traço, a [tela](/conceitos/quadro-branco-com-websocket-tela) já resolveu.

**Com 300, ele quebra.** O processador chega ao limite, a fila cresce, e a demora vai a segundos. O pior é que não dá sinal antes: com 150 pessoas, tudo parecia bem, com 43%.

**O cliente parado custou 3,8 MB** em oito segundos, para o servidor ingênuo. Um só. No nosso, zero: a remessa é tão menor que coube inteira no caminho. O freio de 128 KB nem precisou entrar, e por isso ele tem um [teste próprio](/conceitos/quadro-branco-com-websocket-freios).

> [!nao] Medir com o cliente no limite
>
> O programa que finge ser 300 pessoas também gasta processador. Se ele estiver no máximo, a demora medida é dele. Aqui só **uma** pessoa abre as mensagens e confere a hora. As outras contam os bytes e jogam fora.

> [!atencao] Os números são desta mesa
>
> Servidor e clientes rodaram no mesmo computador, com 16 processadores lógicos e sem rede de verdade no meio. A segunda rodada deu valores próximos: 2,3 e 2,5 segundos no caso que quebra, 27 e 32 milissegundos no nosso. Pela internet, some a distância.
