> [!definicao]
>
> O Node.js atende todo mundo com **uma thread**. Uma conta de 20 ms ocupa essa thread por 20 ms, e ninguém mais é atendido. *Worker threads* fazem a conta **ao lado**, sem parar a fila.

> [!analogia] O caixa e a cozinha
>
> Se o caixa da lanchonete também fritasse o hambúrguer, a fila pararia a cada pedido. Ele anota, passa o papel para a **cozinha** e chama o próximo. Quando o lanche fica pronto, a cozinha avisa pelo **número do pedido**.

```animacao
caixa-e-cozinha-node
```

## Por que a conta é demorada

O ingresso leva um código que prova que fomos nós que emitimos. Usamos `scrypt`, uma função **lenta de propósito**: quem tentar adivinhar o segredo por tentativa gasta esse tempo em cada palpite.

```ts src/infra/ingresso.worker.ts
import { scryptSync } from 'node:crypto'
import { parentPort, workerData } from 'node:worker_threads'

parentPort!.on('message', ({ numero, texto }: { numero: number; texto: string }) => {
  const codigo = scryptSync(texto, workerData as string, 24).toString('base64url')
  parentPort!.postMessage({ numero, ingresso: `${texto}.${codigo}` })
})
```

## A equipe

```ts src/infra/ingressos.ts
import { Worker } from 'node:worker_threads'
import type { Ingressos } from '../aplicacao/portas.ts'

type Espera = { resolve: (ingresso: string) => void; reject: (erro: Error) => void; worker: number }

/** Assina ingressos em outras threads, para a porta de entrada nunca parar. */
export function ingressosEmThreads(segredo: string, quantos = 2): Ingressos & { fechar(): Promise<unknown> } {
  const esperas = new Map<number, Espera>()
  let numero = 0

  const abrir = (indice: number) => {
    const worker = new Worker(new URL('./ingresso.worker.ts', import.meta.url), { workerData: segredo })
    worker.on('message', ({ numero, ingresso }) => {
      esperas.get(numero)?.resolve(ingresso)
      esperas.delete(numero)
    })
    worker.on('error', (erro) => {
      for (const [n, e] of esperas) if (e.worker === indice) esperas.delete(n), e.reject(erro as Error)
      equipe[indice] = abrir(indice)
    })
    return worker
  }
  const equipe: Worker[] = Array.from({ length: quantos }, (_, i) => abrir(i))

  return {
    emitir(assento, cliente) {
      return new Promise((resolve, reject) => {
        const worker = ++numero % quantos
        esperas.set(numero, { resolve, reject, worker })
        equipe[worker].postMessage({ numero, texto: `${assento}.${Buffer.from(cliente).toString('base64url')}` })
      })
    },
    fechar: () => Promise.all(equipe.map((w) => w.terminate())),
  }
}
```

O `numero` faz o papel do número do pedido. A resposta pode voltar fora de ordem, e o `Map` de esperas sabe a quem entregar.

> [!atencao] E o scrypt assíncrono?
>
> O Node.js tem `crypto.scrypt`, que já roda fora da thread principal, num grupo interno de quatro threads. Num caso só de criptografia, ele resolve com menos código. Usamos *workers* porque o mesmo molde serve para **qualquer** conta sua, como desenhar o PDF do ingresso, e para não disputar aquele grupo com os arquivos e o DNS.

## O servidor

A camada HTTP só traduz: pedido vira chamada, e erro da regra vira status.

```ts src/http/servidor.ts
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { Bilheteria } from '../aplicacao/bilheteria.ts'
import { RegraQuebrada } from '../dominio/assento.ts'
import type { criarAoVivo } from '../infra/ao-vivo.ts'
import type { MapaPronto } from '../infra/mapa.ts'
import { PagamentoForaDoAr } from '../infra/pagamento-http.ts'

type Pecas = { bilheteria: Bilheteria; mapa: { ler(): MapaPronto }; aoVivo: ReturnType<typeof criarAoVivo> }

const STATUS = { inexistente: 404, ocupado: 409, expirada: 410, recusado: 402 }

function json(res: ServerResponse, status: number, corpo: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(corpo))
}

async function lerCliente(req: IncomingMessage): Promise<string | undefined> {
  let texto = ''
  for await (const pedaco of req.setEncoding('utf8')) {
    texto += pedaco
    if (texto.length > 1_000) return undefined
  }
  try {
    const { cliente } = JSON.parse(texto)
    return typeof cliente === 'string' && cliente.length > 0 && cliente.length <= 80 ? cliente : undefined
  } catch {
    return undefined
  }
}

export function criarServidor({ bilheteria, mapa, aoVivo }: Pecas) {
  return createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url!, 'http://local')

      if (req.method === 'GET' && pathname === '/mapa') {
        const { etiqueta, corpo, menor } = mapa.ler()
        res.setHeader('etag', etiqueta).setHeader('cache-control', 'no-cache').setHeader('vary', 'accept-encoding')
        if (req.headers['if-none-match'] === etiqueta) return void res.writeHead(304).end()
        const comprime = /\bgzip\b/.test(String(req.headers['accept-encoding']))
        res.setHeader('content-type', 'application/json; charset=utf-8')
        if (comprime) res.setHeader('content-encoding', 'gzip')
        return void res.end(comprime ? menor : corpo)
      }
      if (req.method === 'GET' && pathname === '/ao-vivo') return aoVivo.entrar(res)
      if (req.method === 'GET' && pathname === '/saude') return json(res, 200, { ok: true, plateia: aoVivo.total })

      const acao = /^\/assentos\/([A-Z0-9-]{1,12})\/(reserva|compra)$/.exec(pathname)
      if (req.method === 'POST' && acao) {
        const cliente = await lerCliente(req)
        if (!cliente) return json(res, 400, { erro: 'Envie {"cliente": "nome"}' })
        const [, id, tipo] = acao
        return json(res, 201, tipo === 'reserva' ? await bilheteria.reservar(id, cliente) : await bilheteria.comprar(id, cliente))
      }
      json(res, 404, { erro: 'Endereço não encontrado' })
    } catch (erro) {
      if (erro instanceof RegraQuebrada) return json(res, STATUS[erro.motivo], { erro: erro.message })
      if (erro instanceof PagamentoForaDoAr) return json(res.setHeader('retry-after', '10'), 503, { erro: erro.message })
      console.error(erro)
      if (!res.headersSent) json(res, 500, { erro: 'Erro interno' })
    }
  })
}
```

| Motivo da regra | Status | Leitura |
| --- | --- | --- |
| `inexistente` | 404 | Essa cadeira não existe |
| `ocupado` | 409 | Alguém chegou antes |
| `expirada` | 410 | Sua reserva venceu |
| `recusado` | 402 | O cartão não passou |

## A montagem

```ts src/montar.ts
import { criarBilheteria } from './aplicacao/bilheteria.ts'
import type { Pagamentos } from './aplicacao/portas.ts'
import { criarServidor } from './http/servidor.ts'
import { criarAoVivo } from './infra/ao-vivo.ts'
import { assentosEmLote } from './infra/assentos-em-lote.ts'
import { assentosNoSqlite } from './infra/assentos-sqlite.ts'
import { abrirBanco } from './infra/banco.ts'
import { ingressosEmThreads } from './infra/ingressos.ts'
import { criarMapa } from './infra/mapa.ts'

/** O único arquivo que conhece todas as peças. */
export function montar(config: { banco: string; segredo: string; pagamentos: Pagamentos; agora?: () => number }) {
  const { agora = Date.now, pagamentos } = config
  const banco = abrirBanco(config.banco)
  const assentos = assentosEmLote(banco, assentosNoSqlite(banco))
  const mapa = criarMapa(assentos, agora)
  const aoVivo = criarAoVivo()
  const ingressos = ingressosEmThreads(config.segredo)
  const avisos = {
    publicar(assento: Parameters<typeof mapa.publicar>[0]) {
      mapa.publicar(assento)
      aoVivo.publicar(assento)
    },
  }
  const bilheteria = criarBilheteria({ assentos, pagamentos, ingressos, avisos, agora })
  const servidor = criarServidor({ bilheteria, mapa, aoVivo })

  return {
    servidor,
    async fechar() {
      aoVivo.fechar()
      await new Promise((pronto) => servidor.close(pronto))
      await ingressos.fechar()
      banco.close()
    },
  }
}
```

```ts src/main.ts
import { montar } from './montar.ts'
import { pagamentoPorHttp } from './infra/pagamento-http.ts'

const { PORT = '3000', BANCO = 'bilheteria.db', SEGREDO, PAGAMENTO_URL } = process.env
if (!SEGREDO || !PAGAMENTO_URL) throw new Error('Defina SEGREDO e PAGAMENTO_URL')

const { servidor, fechar } = montar({ banco: BANCO, segredo: SEGREDO, pagamentos: pagamentoPorHttp(PAGAMENTO_URL) })
servidor.listen(Number(PORT), () => console.log(`Bilheteria aberta na porta ${PORT}`))

for (const sinal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(sinal, async () => {
    console.log('Fechando: ninguém novo entra, quem está dentro termina')
    setTimeout(() => process.exit(1), 10_000).unref()
    await fechar()
  })
}
```

Ao receber `SIGTERM`, o programa fecha a porta de entrada, espera quem está sendo atendido, encerra as *threads* e só então fecha o banco. O limite de dez segundos evita que uma conexão presa segure o desligamento para sempre.
