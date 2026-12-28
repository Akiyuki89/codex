> [!definicao]
>
> **Contrapressão** é quem está atrasado conseguir segurar quem está adiantado. Ela vale para os dois sentidos: o cliente que lê devagar e o cliente que envia rápido demais.

> [!analogia] A criança que não respira
>
> Todo mundo conhece a criança que volta da escola e conta tudo **sem respirar**. A avó não manda calar nem finge que ouviu. Ela levanta a mão: “calma, engole, agora continua”. A história chega inteira. Só chega num ritmo que dá para acompanhar.

```animacao
crianca-que-conta-tudo-websocket
```

## O servidor

```ts src/servidor/servidor.ts
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { WebSocketServer, type WebSocket } from 'ws'
import { lerDoCliente } from '../nucleo/mensagens.ts'
import { criarBalde } from './balde.ts'
import { abrirDiario } from './diario.ts'
import { criarSala, type Linha } from './sala.ts'

const arquivos: Record<string, [string, string]> = {
  '/': ['publico/index.html', 'text/html; charset=utf-8'],
  '/pagina.js': ['publico/pagina.js', 'text/javascript'],
}
export const opcoes = { porta: 0, diario: 'quadro.diario', origens: [] as string[], passo: 33, pulso: 15_000, porSegundo: 100, cabem: 300, pessoas: 1000 }

export async function abrirServidor(pedidas: Partial<typeof opcoes> = {}) {
  const { porta, diario: caminho, origens, passo, pulso, porSegundo, cabem, pessoas } = { ...opcoes, ...pedidas }
  const permitidas = new Set(origens)
  const diario = await abrirDiario(caminho)
  const sala = criarSala(diario)
  const http = createServer(async (pedido, resposta) => {
    const { pathname } = new URL(pedido.url ?? '/', 'http://interno')
    if (pathname === '/saude') return void resposta.end(JSON.stringify({ conectados: soquetes.clients.size, ordem: sala.ultima() }))
    const [arquivo, tipo] = arquivos[pathname] ?? []
    if (!arquivo) return void resposta.writeHead(404).end()
    resposta.writeHead(200, { 'content-type': tipo }).end(await readFile(arquivo))
  })
  const soquetes = new WebSocketServer({
    server: http,
    maxPayload: 8 * 1024,
    // O navegador diz de que página veio a conexão. Sem conferir, qualquer site abre uma em nome do visitante.
    verifyClient: ({ origin }: { origin?: string }) => soquetes.clients.size < pessoas && (!origin || permitidas.has(origin)),
  })
  const vivos = new WeakSet<WebSocket>()

  soquetes.on('connection', (soquete) => {
    const balde = criarBalde(porSegundo, cabem)
    let participante: ReturnType<typeof sala.entrar> | null = null
    const linha: Linha = {
      enviar: (dados) => soquete.send(dados),
      represado: () => soquete.bufferedAmount,
      cortar: (motivo) => soquete.close(motivo === 'aberto em outro lugar' ? 4001 : 1013, motivo),
    }
    const semEntrar = setTimeout(() => participante || soquete.terminate(), 5000)
    let acordar: NodeJS.Timeout | undefined
    vivos.add(soquete)
    soquete.on('pong', () => vivos.add(soquete))
    soquete.on('error', () => {}) // o close vem logo depois e cuida do resto
    soquete.on('close', () => {
      clearTimeout(semEntrar)
      clearTimeout(acordar)
      participante?.sair()
    })
    soquete.on('message', (dados: Buffer) => {
      try {
        const mensagem = lerDoCliente(dados)
        if (mensagem.tipo === 'entrar') participante ??= sala.entrar(linha, mensagem)
        else if (participante) participante.receber(mensagem)
        else throw new RangeError('faltou entrar')
      } catch {
        return soquete.close(1008, 'mensagem inválida')
      }
      // Quem fala demais não é cortado nem perde nada. Só deixamos de escutar por um instante.
      const espera = balde.gastar()
      if (!espera) return
      soquete.pause()
      clearTimeout(acordar)
      acordar = setTimeout(() => soquete.resume(), espera)
    })
  })

  // Sem o diário não há promessa: melhor cair. Quem estava desenhando reenvia na volta.
  const falhou = (erro: unknown) => {
    console.error('o diário não aceitou a escrita', erro)
    process.exit(1)
  }
  const batida = setInterval(() => sala.bater().catch(falhou), passo)
  const coracao = setInterval(() => {
    for (const soquete of soquetes.clients) {
      if (soquete.isPaused) continue // fomos nós que paramos de escutar
      if (!vivos.has(soquete)) soquete.terminate()
      vivos.delete(soquete)
      soquete.ping()
    }
  }, pulso)

  await new Promise<void>((pronto) => http.listen(porta, '127.0.0.1', pronto))
  const endereco = `http://127.0.0.1:${(http.address() as AddressInfo).port}`
  permitidas.add(endereco)
  return {
    endereco,
    sala,
    /** Corta todas as linhas de uma vez, como faria um roteador reiniciado. */
    derrubar: () => soquetes.clients.forEach((s) => s.terminate()),
    represado: () => Math.max(0, ...[...soquetes.clients].map((s) => s.bufferedAmount)),
    async fechar() {
      clearInterval(batida)
      clearInterval(coracao)
      for (const soquete of soquetes.clients) soquete.close(1001, 'volto já')
      http.close()
      await sala.bater()
      await diario.fechar()
      setTimeout(() => soquetes.clients.forEach((s) => s.terminate()), 1000).unref()
    },
  }
}
```

## Quem lê devagar

`bufferedAmount` diz quantos bytes ainda esperam para sair. Acima de 128 KB, a [sala](/conceitos/quadro-branco-com-websocket-ordem) **pula** a pessoa naquela batida. Como existe um marcador, pular não perde nada. Quando a rede melhora, ela recebe o trecho que faltou.

Se ficar 30 segundos entupida, a linha é cortada. O cliente volta sozinho e pede a partir do marcador.

O cursor nem entra na conta. Uma posição velha não serve para nada, e a próxima a substitui.

## Quem envia demais

```ts src/servidor/balde.ts
/** Um balde que enche devagar. Cada mensagem tira uma concha. Vazio, é preciso esperar. */
export function criarBalde(porSegundo: number, cabem: number, agora: () => number = Date.now) {
  let fichas = cabem
  let visto = agora()
  return {
    /** Gasta uma ficha e devolve quantos milissegundos esperar antes de ler de novo. */
    gastar(quantas = 1) {
      const hora = agora()
      fichas = Math.min(cabem, fichas + ((hora - visto) / 1000) * porSegundo) - quantas
      visto = hora
      return fichas >= 0 ? 0 : Math.ceil((-fichas / porSegundo) * 1000)
    },
  }
}
```

O balde começa com 300 fichas e ganha 100 por segundo. A página envia no máximo 30 riscos e 30 posições de cursor por segundo, mesmo com um mouse que avisa mil vezes. Quem desenha nunca percebe o limite.

Quando as fichas acabam, `soquete.pause()` faz o servidor parar de **ler** daquela linha. Os dados se acumulam no caminho, a rede do cliente enche e o navegador dele sente. No cliente, `bufferedAmount` cresce, e a sessão também para de mandar.

> [!atencao] O limite vale na média
>
> O que já chegou no mesmo pacote de rede ainda é processado de uma vez. Uma rajada de alguns milhares de mensagens minúsculas pode passar inteira. A conta fica negativa, e a pausa seguinte é mais longa.

## A porta

- **`verifyClient`** confere a página de origem. O navegador deixa qualquer site abrir um WebSocket para o seu servidor, e só este cabeçalho denuncia. Programas fora do navegador mandam o que quiserem: isto não substitui [autenticação](/conceitos/autenticacao-no-websocket).
- **`maxPayload`** recusa mensagens acima de 8 KB antes de guardá-las.
- **`pulso`** manda um `ping` a cada 15 segundos. Um celular que entrou no túnel não avisa que saiu.

## Os testes da sala

A sala não conhece o WebSocket. Ela fala com uma `Linha`, e no teste a linha é um objeto que finge estar entupido.

```ts testes/sala.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LADO, lerDoServidor, type Operacao } from '../src/nucleo/mensagens.ts'
import { Quadro } from '../src/nucleo/quadro.ts'
import { criarSala, type Linha } from '../src/servidor/sala.ts'

const sorteio = (ate: number) => Math.floor(Math.random() * ate)
const risco = (traco: number, quantos = 5): Operacao => ({ tipo: 'riscar', traco, cor: 1, grossura: 12, pontos: Array.from({ length: quantos * 2 }, () => sorteio(LADO + 1)) })
const memoria = () => ({ registros: [], escrever: async () => {} })
const chave = (n: number) => `chave-${n}`.padEnd(36, '.')

type LinhaFalsa = Linha & { quadro: { atual: Quadro }; vistoAte: number; confirmado: number; fotos: number; preso: number; cortada: string }
/** Uma linha falsa, que guarda o que recebeu e pode fingir que está entupida. */
function linhaFalsa() {
  const quadro = { atual: new Quadro() }
  const linha: LinhaFalsa = {
    quadro, vistoAte: 0, confirmado: -1, fotos: 0, preso: 0, cortada: '',
    enviar(dados: Uint8Array) {
      const m = lerDoServidor(dados)
      if (m.tipo === 'bemvindo') linha.confirmado = m.confirmadoAte
      if (m.tipo === 'foto') { linha.fotos++; linha.vistoAte = m.ate; quadro.atual = Quadro.daFoto(m.riscos, m.apagados) }
      if (m.tipo === 'feitas') {
        assert.equal(m.de, linha.vistoAte, 'pulou ou repetiu uma operação')
        for (const f of m.feitas) quadro.atual.aplicar(f.autor, f.operacao)
        linha.vistoAte += m.feitas.length
      }
    },
    represado: () => linha.preso,
    cortar: (motivo: string) => void (linha.cortada = motivo),
  }
  return linha
}
const entrada = (n: number, vistoAte = 0) => ({ tipo: 'entrar', chave: chave(n), nome: `P${n}`, vistoAte }) as const

test('quem recebe foto e quem recebe tudo chegam ao mesmo quadro', async () => {
  const sala = criarSala(memoria(), { guardar: 50 })
  const antiga = linhaFalsa()
  sala.entrar(antiga, entrada(1))
  const autor = sala.entrar(linhaFalsa(), entrada(2))
  for (let n = 1; n <= 500; n++) {
    autor.receber({ tipo: 'fazer', numero: n, operacao: n % 9 ? risco(n - (n % 4)) : { tipo: 'apagar', autor: 2, traco: sorteio(n) } })
    if (n % 20 === 0) await sala.bater()
  }
  const nova = linhaFalsa()
  sala.entrar(nova, entrada(3))
  await sala.bater()
  assert.equal(antiga.fotos, 0)
  assert.equal(nova.fotos, 1)
  assert.deepEqual([...nova.quadro.atual.tracos], [...antiga.quadro.atual.tracos])
  assert.deepEqual([...nova.quadro.atual.tracos], [...sala.quadro.tracos])
})

test('rede entupida não recebe nada, e depois recebe tudo o que faltou', async () => {
  const sala = criarSala(memoria())
  const lenta = linhaFalsa()
  sala.entrar(lenta, entrada(1))
  await sala.bater()
  const autor = sala.entrar(linhaFalsa(), entrada(2))
  lenta.preso = 1e6
  for (let n = 1; n <= 100; n++) {
    autor.receber({ tipo: 'fazer', numero: n, operacao: risco(n) })
    await sala.bater()
  }
  assert.equal(lenta.vistoAte, 0)
  lenta.preso = 0
  await sala.bater()
  assert.equal(lenta.vistoAte, 100)
})

test('só confirma o que já está no disco', async () => {
  let soltar = () => {}
  const sala = criarSala({ registros: [], escrever: () => new Promise<void>((pronto) => (soltar = pronto)) })
  const primeira = sala.entrar(linhaFalsa(), entrada(1))
  primeira.receber({ tipo: 'fazer', numero: 1, operacao: risco(1) })
  const gravando = sala.bater()
  primeira.receber({ tipo: 'fazer', numero: 2, operacao: risco(2) }) // esta fica para o próximo lote
  const volta = linhaFalsa()
  sala.entrar(volta, entrada(1)) // caiu e voltou antes de o disco responder
  soltar()
  await gravando
  assert.equal(volta.confirmado, -1, 'prometeu cedo demais')
  const segundoLote = sala.bater()
  soltar()
  await segundoLote
  assert.equal(volta.confirmado, 2)
})
```

> [!nao] Cortar quem passou do limite
>
> Parece mais simples. O cliente legítimo que ficou dez minutos sem rede volta com tudo de uma vez, é cortado, volta, é cortado. Ele nunca termina de entregar. Reserve o corte para mensagem inválida.
