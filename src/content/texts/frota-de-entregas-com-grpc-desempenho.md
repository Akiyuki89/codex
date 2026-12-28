> [!definicao]
>
> Comparar dois protocolos com justiça é dar **o mesmo trabalho** aos dois, na mesma máquina e na mesma linguagem, e mostrar também onde o seu preferido perde.

> [!analogia] A moto ou a van
>
> Para levar um envelope, a moto ganha da van. Para levar trezentos, a van faz uma viagem, e a moto faz trezentas. Perguntar “qual é mais rápida?” sem dizer **o que vai dentro** não tem resposta.

```animacao
moto-ou-van-grpc
```

## O mesmo trabalho atrás dos dois

```ts medir/servidor.ts
import { Server } from '@grpc/grpc-js'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { abrir, v1 } from '../src/contrato.ts'
import { palpite, type Ponto } from '../src/dominio/cidade.ts'
import type { RastreioHandlers } from '../src/gerado/frota/v1/Rastreio.ts'
import type { RotasHandlers } from '../src/gerado/frota/v1/Rotas.ts'

/** O mesmo trabalho, minúsculo de propósito, atrás dos dois protocolos. Sobra o custo da conversa. */
const grpc = new Server()
grpc.addService(v1.Rotas.service, { Calcular: ({ request }, responder) => responder(null, { segundos: palpite(request.de!, request.para!) }) } satisfies RotasHandlers)
grpc.addService(v1.Rastreio.service, {
  Assistir: (tela) => tela.end(),
  Acompanhar(linha) {
    let quantas = 0
    linha.on('data', () => ++quantas % 100 === 0 && linha.write({ confirmadaAte: quantas }))
    linha.on('end', () => linha.end())
  },
} satisfies RastreioHandlers)

const http = createServer(async (pedido, resposta) => {
  let texto = ''
  for await (const parte of pedido.setEncoding('utf8')) texto += parte
  const corpo = JSON.parse(texto) as { de: Ponto; para: Ponto } | unknown[]
  const volta = Array.isArray(corpo) ? { confirmadaAte: corpo.length } : { segundos: palpite(corpo.de, corpo.para) }
  resposta.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(volta))
})
await new Promise<void>((pronto) => http.listen(0, '127.0.0.1', pronto))
process.on('message', () => process.send!(process.cpuUsage()))
process.send!({ grpc: await abrir(grpc, 0), http: (http.address() as AddressInfo).port })
```

A conta é minúscula de propósito. Assim, o que se mede é o custo de conversar.

```ts medir/medir.ts
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { Agent, request } from 'node:http'
import { connect, createServer, type AddressInfo } from 'node:net'
import { ligar } from '../src/contrato.ts'
import { esquina } from '../src/dominio/cidade.ts'

const filho = fork('medir/servidor.ts')
const [portas] = (await once(filho, 'message')) as [{ grpc: number; http: number }]
const cpu = async () => {
  filho.send('quanto?')
  const [{ user, system }] = (await once(filho, 'message')) as [NodeJS.CpuUsage]
  return (user + system) / 1000
}

/** Um cano no meio do caminho, que só conta os bytes que passam. */
async function cano(porta: number) {
  const conta = { bytes: 0 }
  const servidor = createServer((entrada) => {
    const saida = connect(porta, '127.0.0.1')
    for (const [de, para] of [[entrada, saida], [saida, entrada]] as const) {
      de.on('data', (d) => (conta.bytes += d.length))
      de.on('error', () => para.destroy())
      de.pipe(para)
    }
  }).listen(0, '127.0.0.1')
  await once(servidor, 'listening')
  return { conta, porta: (servidor.address() as AddressInfo).port, fechar: () => servidor.close() }
}

const agente = new Agent({ keepAlive: true, maxSockets: 50 })
const postar = (porta: number, corpo: unknown) =>
  new Promise<unknown>((pronto, falhou) => {
    const texto = JSON.stringify(corpo)
    request({ host: '127.0.0.1', port: porta, method: 'POST', agent: agente, headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(texto) } }, async (r) => {
      let volta = ''
      for await (const parte of r.setEncoding('utf8')) volta += parte
      pronto(JSON.parse(volta))
    }).on('error', falhou).end(texto)
  })

const pergunta = { de: esquina(10, 10), para: esquina(300, 200) }
const jeitos = {
  gRPC(porta: number) {
    const cliente = ligar.rotas(`127.0.0.1:${porta}`)
    return { pedir: () => new Promise<unknown>((pronto, falhou) => cliente.calcular(pergunta, { deadline: Date.now() + 5000 }, (e, r) => (e ? falhou(e) : pronto(r)))), fechar: () => cliente.close() }
  },
  'JSON por HTTP': (porta: number) => ({ pedir: () => postar(porta, pergunta), fechar: () => {} }),
}

async function perguntas(jeito: keyof typeof jeitos, juntos: number, segundos = 5) {
  const porta = jeito === 'gRPC' ? portas.grpc : portas.http
  const { pedir, fechar } = jeitos[jeito](porta)
  for (let i = 0; i < 3000; i++) await pedir() // aquecer
  const demoras: number[] = []
  const antes = await cpu()
  const fim = performance.now() + segundos * 1000
  await Promise.all(Array.from({ length: juntos }, async () => {
    while (performance.now() < fim) {
      const inicio = performance.now()
      await pedir()
      demoras.push(performance.now() - inicio)
    }
  }))
  const gasto = (await cpu()) - antes
  fechar()
  const c = await cano(porta)
  const contado = jeitos[jeito](c.porta)
  await contado.pedir()
  c.conta.bytes = 0
  for (let i = 0; i < 200; i++) await contado.pedir()
  contado.fechar()
  c.fechar()
  demoras.sort((a, b) => a - b)
  return {
    jeito,
    juntos,
    porSegundo: Math.round(demoras.length / segundos),
    p50ms: Number(demoras[demoras.length >> 1]!.toFixed(2)),
    p99ms: Number(demoras[Math.floor(demoras.length * 0.99)]!.toFixed(2)),
    cpuPorMil: `${Math.round((gasto / demoras.length) * 1000)} ms`,
    bytesIdaEVolta: Math.round(c.conta.bytes / 200),
  }
}
const tabela = []
for (const juntos of [1, 50]) for (const jeito of ['gRPC', 'JSON por HTTP'] as const) tabela.push(await perguntas(jeito, juntos))
console.table(tabela)

const posicao = (i: number) => ({ entregadorId: 'moto-1', sequencia: i + 1, ponto: esquina(i % 900, 10), veiculo: 'VEICULO_MOTO' as const, bateria: 80 })
const TOTAL = 20_000
const envios = {
  async 'gRPC, linha contínua'(porta: number) {
    const cliente = ligar.rastreio(`127.0.0.1:${porta}`)
    const linha = cliente.acompanhar()
    linha.on('data', () => {})
    for (let i = 0; i < TOTAL; i++) if (!linha.write(posicao(i))) await once(linha, 'drain')
    linha.end()
    await once(linha, 'status')
    cliente.close()
  },
  async 'JSON, um pedido por posição'(porta: number) {
    let i = 0
    await Promise.all(Array.from({ length: 50 }, async () => {
      while (i < TOTAL) await postar(porta, [posicao(i++)])
    }))
  },
  async 'JSON, cem por pedido'(porta: number) {
    for (let i = 0; i < TOTAL; i += 100) await postar(porta, Array.from({ length: 100 }, (_, k) => posicao(i + k)))
  },
}
const idas = []
for (const [jeito, enviar] of Object.entries(envios)) {
  const porta = jeito.startsWith('gRPC') ? portas.grpc : portas.http
  await enviar(porta)
  const antes = await cpu()
  const inicio = performance.now()
  await enviar(porta)
  const ms = performance.now() - inicio
  const gasto = (await cpu()) - antes
  const c = await cano(porta)
  await enviar(c.porta)
  c.fechar()
  idas.push({ jeito, 'ms para 20 mil': Math.round(ms), cpuDoServidor: `${Math.round(gasto)} ms`, bytesPorPosicao: Math.round(c.conta.bytes / TOTAL) })
}
console.table(idas)
agente.destroy()
filho.kill()
```

O `cano` fica entre o cliente e o servidor e conta cada byte que passa, com cabeçalhos e tudo. Medir só o tamanho da mensagem favoreceria os dois lados da propaganda.

```text segunda de duas rodadas
┌─────────┬─────────────────┬────────┬────────────┬───────┬───────┬───────────┬────────────────┐
│ (index) │ jeito           │ juntos │ porSegundo │ p50ms │ p99ms │ cpuPorMil │ bytesIdaEVolta │
├─────────┼─────────────────┼────────┼────────────┼───────┼───────┼───────────┼────────────────┤
│ 0       │ 'gRPC'          │ 1      │ 3751       │ 0.21  │ 0.98  │ '148 ms'  │ 118            │
│ 1       │ 'JSON por HTTP' │ 1      │ 6362       │ 0.14  │ 0.38  │ '69 ms'   │ 398            │
│ 2       │ 'gRPC'          │ 50     │ 15530      │ 2.8   │ 6.99  │ '39 ms'   │ 118            │
│ 3       │ 'JSON por HTTP' │ 50     │ 26232      │ 1.84  │ 3.99  │ '27 ms'   │ 398            │
└─────────┴─────────────────┴────────┴────────────┴───────┴───────┴───────────┴────────────────┘
┌─────────┬───────────────────────────────┬────────────────┬───────────────┬─────────────────┐
│ (index) │ jeito                         │ ms para 20 mil │ cpuDoServidor │ bytesPorPosicao │
├─────────┼───────────────────────────────┼────────────────┼───────────────┼─────────────────┤
│ 0       │ 'gRPC, linha contínua'        │ 338            │ '234 ms'      │ 41              │
│ 1       │ 'JSON, um pedido por posição' │ 743            │ '512 ms'      │ 440             │
│ 2       │ 'JSON, cem por pedido'        │ 40             │ '19 ms'       │ 131             │
└─────────┴───────────────────────────────┴────────────────┴───────────────┴─────────────────┘
```

## Por que o JSON ganhou nas perguntas

A fama do gRPC é de ser veloz, e em Go ou C++ costuma ser. No Node.js, a situação é outra. O `JSON.parse` e o HTTP/1.1 são código nativo, polido por muitos anos. O `@grpc/grpc-js` é escrito em **JavaScript**, e trata quadros, prazos e códigos de cada chamada.

Com cinquenta pedidos ao mesmo tempo, a diferença diminui em processador: 39 contra 27 milissegundos a cada mil. O gRPC põe todos na mesma ligação.

## Onde o gRPC ganhou

**Nos dados.** O HTTP/2 lembra os cabeçalhos já enviados e não os repete. Foram 118 bytes contra 398. No celular de um entregador, com plano de dados limitado, isso conta.

**Na conversa contínua.** Vinte mil posições levaram 338 milissegundos, contra 743 com um pedido para cada. E a entrega desce pela mesma linha, na hora.

A terceira linha da tabela é a lição mais útil. **Juntar cem posições** num pedido comum foi oito vezes mais rápido que a linha contínua. Se o mapa pode esperar um minuto, não é preciso linha aberta nenhuma.

## Como decidir

| Situação | Escolha |
| --- | --- |
| Navegador falando com o servidor | JSON por HTTP |
| Poucos serviços, todos em Node.js | JSON por HTTP, com um esquema |
| Serviços em várias linguagens | gRPC: um contrato gera tudo |
| Conversa contínua nos dois sentidos | gRPC, ou WebSocket no navegador |
| Muitos dados que podem esperar | Lotes, em qualquer um dos dois |

Neste projeto, o motivo do gRPC não foi velocidade. Foi o contrato conferido, o prazo que atravessa os serviços e a linha nos dois sentidos.

> [!nao] Trocar para gRPC para “ficar rápido”
>
> Se a chamada consulta um banco por 20 milissegundos, a diferença entre os dois é de um décimo de milissegundo. Ninguém nota. Meça onde o tempo vai antes de trocar de protocolo.

> [!atencao] Limites desta medida
>
> Cliente e servidor no mesmo computador, com 16 processadores lógicos, sem criptografia e sem distância. Numa rede lenta, menos bytes valem mais. A primeira rodada deu a mesma ordem, com até 30% de variação nas velocidades.
