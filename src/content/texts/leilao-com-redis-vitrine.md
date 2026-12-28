> [!definicao]
>
> O **estouro do cache** (*cache stampede*) acontece quando a cópia vence e centenas de pedidos correm, no mesmo instante, para o serviço lento que o cache deveria proteger.

> [!analogia] O cartaz do cinema
>
> O cartaz da semana passada fica na parede **até o novo chegar**. Um funcionário vai à gráfica, e o público continua lendo o antigo. Ninguém arranca o cartaz para depois mandar a fila inteira perguntar na gráfica o que está passando.

```animacao
cartaz-do-cinema-redis
```

## Duas validades

O truque é guardar a cópia por mais tempo do que ela vale:

| Validade | Quanto | O que significa |
| --- | --- | --- |
| Fresca | 1 minuto | Pode usar sem pensar |
| Sobra | Mais 10 minutos | Pode usar, e alguém deve buscar outra |
| Depois disso | | O Redis apagou, e é preciso esperar |

## O código

```ts src/infra/catalogo-com-cache.ts
import { randomUUID } from 'node:crypto'
import { setTimeout as esperar } from 'node:timers/promises'
import type { Catalogo } from '../aplicacao/portas.ts'
import type { Descricao } from '../dominio/leilao.ts'
import type { Redis } from './conexao.ts'

type Guardado = { dado: Descricao | null; frescoAte: number }

/** Embrulha um catálogo lento. Só um pedido, no sistema inteiro, vai até ele por vez. */
export function catalogoComCache(redis: Redis, lento: Catalogo, { fresco = 60_000, sobra = 600_000, trava = 5_000 } = {}): Catalogo {
  const emVoo = new Map<string, Promise<Descricao | null>>()

  async function renovar(id: string): Promise<boolean> {
    const senha = randomUUID()
    if (!(await redis.set(`trava:${id}`, senha, { condition: 'NX', expiration: { type: 'PX', value: trava } }))) return false
    try {
      const dado = await lento.descrever(id)
      // O que não existe também é guardado, por pouco tempo, para ninguém insistir nele.
      const validade = dado ? fresco : Math.min(fresco, 5_000)
      const guardar: Guardado = { dado, frescoAte: Date.now() + validade }
      const expiration = { type: 'PX', value: validade + (dado ? sobra : 0) } as const
      await redis.set(`catalogo:${id}`, JSON.stringify(guardar), { expiration })
      return true
    } finally {
      // Só apaga a trava se ela ainda for minha.
      await redis.delEx(`trava:${id}`, { condition: 'IFEQ', matchValue: senha })
    }
  }

  async function buscar(id: string): Promise<Descricao | null> {
    const desistirEm = Date.now() + trava * 2
    while (Date.now() < desistirEm) {
      const texto = await redis.get(`catalogo:${id}`)
      if (texto) {
        const { dado, frescoAte }: Guardado = JSON.parse(texto)
        // Vencido, mas utilizável: responde já e renova por trás.
        if (Date.now() >= frescoAte) renovar(id).catch((erro) => console.error('Catálogo:', erro.message))
        return dado
      }
      if (!(await renovar(id))) await esperar(20 + Math.random() * 30)
    }
    throw new Error('O catálogo não respondeu')
  }

  return {
    descrever(id) {
      // Pedidos iguais no mesmo processo esperam a mesma resposta.
      let busca = emVoo.get(id)
      if (!busca) emVoo.set(id, (busca = buscar(id).finally(() => emVoo.delete(id))))
      return busca
    },
  }
}
```

São três camadas, da mais barata para a mais cara:

1. **No mesmo processo**, o `Map` chamado `emVoo` faz pedidos iguais esperarem a mesma resposta.
2. **Entre servidores**, a trava `SET … NX` deixa só um buscar.
3. **No tempo**, a cópia vencida responde aos outros na hora.

O que não existe também é guardado, por cinco segundos. Sem isso, um endereço errado compartilhado num grupo iria ao catálogo a cada clique.

## A senha da trava

A trava tem prazo de 5 segundos, para não ficar presa se o servidor cair. E se o catálogo demorar 6? A trava vence, outro servidor pega, e o primeiro, ao terminar, **apagaria a trava do segundo**.

Por isso guardamos uma senha sorteada, e o `DELEX … IFEQ` apaga só se ela ainda for a nossa.

> [!sim] Trava para economizar, não para garantir
>
> Se dois buscarem ao mesmo tempo por azar, o resultado é o mesmo, com uma ida a mais. É para isso que essa trava serve. Para decidir quem ganhou o leilão, usamos a [função](/conceitos/leilao-com-redis-lances).

## A página que se mexe

A função publica cada mudança no canal `ao-vivo`. O servidor ouve e repassa a quem está com a página aberta, por *Server-Sent Events*: uma resposta HTTP que fica aberta e recebe linhas novas.

```ts src/infra/ao-vivo.ts
import type { ServerResponse } from 'node:http'
import type { Redis } from './conexao.ts'

/** Uma assinatura no Redis por servidor; daqui para as telas, a cópia é local. */
export async function criarAoVivo(redis: Redis) {
  const plateias = new Map<string, Set<ServerResponse>>()
  const ouvinte = redis.duplicate()
  ouvinte.on('error', (erro) => console.error('Ao vivo:', erro.message))
  await ouvinte.connect()
  await ouvinte.subscribe('ao-vivo', (aviso) => {
    for (const res of plateias.get(JSON.parse(aviso).id) ?? []) {
      if (res.writableLength > 64 * 1024) res.destroy() // lê devagar demais: o navegador volta sozinho
      else res.write(`data: ${aviso}\n\n`)
    }
  })

  return {
    entrar(id: string, res: ServerResponse) {
      const plateia = plateias.get(id) ?? new Set()
      plateias.set(id, plateia.add(res))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }).write('retry: 2000\n\n')
      res.on('close', () => {
        plateia.delete(res)
        if (plateia.size === 0 && plateias.get(id) === plateia) plateias.delete(id)
      })
    },
    async fechar() {
      for (const plateia of plateias.values()) for (const res of plateia) res.end()
      await ouvinte.close()
    },
  }
}
export type AoVivo = Awaited<ReturnType<typeof criarAoVivo>>
```

Com mil telas em um servidor, o Redis manda o aviso **uma vez**, e o servidor faz as mil cópias. Mil assinaturas no Redis fariam o mesmo efeito com muito mais trabalho.

No navegador:

```js
const avisos = new EventSource('/lotes/relogio/ao-vivo')
avisos.onopen = () => baixarLoteInteiro()
avisos.onmessage = (e) => pintar(JSON.parse(e.data))
```

Um aviso pode se perder numa queda de conexão. O `onopen` baixa o estado completo a cada volta, e o campo `lances` ajuda: se ele pular de 7 para 9, falta um, e basta baixar de novo.

## O servidor

```ts src/http/servidor.ts
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { Casa } from '../aplicacao/casa.ts'
import { LanceRecusado } from '../dominio/leilao.ts'
import type { AoVivo } from '../infra/ao-vivo.ts'

const STATUS = { inexistente: 404, encerrado: 410, baixo: 409, 'ja-lidera': 409, devagar: 429 }

function json(res: ServerResponse, status: number, corpo: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(corpo))
}

async function lerLance(req: IncomingMessage) {
  let texto = ''
  for await (const pedaco of req.setEncoding('utf8')) if ((texto += pedaco).length > 1_000) return undefined
  try {
    const { pessoa, centavos } = JSON.parse(texto)
    const vale = /^[\w-]{1,40}$/.test(pessoa) && Number.isSafeInteger(centavos) && centavos > 0
    return vale ? { pessoa: pessoa as string, centavos: centavos as number } : undefined
  } catch {
    return undefined
  }
}

export function criarServidor(casa: Casa, aoVivo: AoVivo) {
  return createServer(async (req, res) => {
    try {
      const [, id, acao] = /^\/lotes\/([\w-]{1,40})(?:\/(lances|ao-vivo))?$/.exec(req.url ?? '') ?? []

      if (id && req.method === 'POST' && acao === 'lances') {
        const lance = await lerLance(req)
        if (!lance) return json(res, 400, { erro: 'Envie {"pessoa": "ana", "centavos": 5000}' })
        return json(res, 201, await casa.darLance(id, lance.pessoa, lance.centavos))
      }
      if (id && req.method === 'GET' && acao === 'ao-vivo') return aoVivo.entrar(id, res)
      if (id && req.method === 'GET' && !acao) {
        const lote = await casa.verLote(id)
        return lote ? json(res, 200, lote) : json(res, 404, { erro: 'Esse lote não existe' })
      }
      if (req.url === '/saude') return json(res, 200, { ok: true })
      json(res, 404, { erro: 'Endereço não encontrado' })
    } catch (erro) {
      if (erro instanceof LanceRecusado)
        return json(res, STATUS[erro.motivo], { erro: erro.message, motivo: erro.motivo, minimo: erro.minimo })
      console.error(erro)
      if (!res.headersSent) json(res, 500, { erro: 'Erro interno' })
    }
  })
}
```

Cada motivo da regra vira um status: `409` para lance baixo, `410` para lote encerrado, `429` para quem foi rápido demais.

> [!nao] Apagar o cache quando o produto muda
>
> Apagar traz o estouro de volta, justamente na hora da novidade. Marque a cópia como **vencida**, gravando `frescoAte` igual a zero, e deixe o próximo pedido renovar.

> [!atencao] Cópia vencida é escolha
>
> A descrição de um relógio pode estar um minuto atrasada. O preço, não. Por isso o preço vem sempre direto do lote, e só a descrição passa pelo cache.
