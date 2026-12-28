> [!definicao]
>
> Um **fluxo de mudanças** (*change stream*) é uma conexão em que o MongoDB conta tudo o que foi gravado, na ordem. Cada notícia vem com um **marcador** (*resume token*), que permite voltar àquele ponto mais tarde.

> [!analogia] O marcador de página
>
> Você lê um livro grosso antes de dormir. Se dormir sem **marcador**, amanhã não sabe onde parou. Com ele, abre direto na página certa. E o cuidado é ler primeiro e mover o marcador depois: no pior caso, relê um parágrafo.

```animacao
marcador-de-pagina-mongodb
```

## Dois ouvintes, duas necessidades

| | Telas abertas | Avise-me quando voltar |
| --- | --- | --- |
| Quem ouve | Cada cópia do site | O zelador |
| Se perder uma mudança | A próxima corrige | Alguém deixa de comprar |
| Marcador | Não precisa | Salvo no banco |

## Ouvir o banco

```ts src/infra/mudancas-no-mongo.ts
import type { ChangeStreamDocument, ResumeToken } from 'mongodb'
import type { Mudancas } from '../aplicacao/portas.ts'
import type { Banco, ProdutoGuardado } from './banco.ts'

const campoMudou = (campo: string) => ({ [`updateDescription.updatedFields.${campo}`]: { $exists: true } })

/** Acompanha preço e estoque. Com um nome de leitor, guarda até onde já foi e continua dali. */
export const mudancasNoMongo = ({ produtos, marcadores }: Banco, leitor?: string): Mudancas => ({
  async acompanhar(tratar, parar) {
    const marcador = leitor ? await marcadores.findOne({ _id: leitor }) : null
    const fluxo = produtos.watch<ProdutoGuardado, ChangeStreamDocument<ProdutoGuardado>>(
      [{ $match: { $or: [{ operationType: 'insert' }, campoMudou('estoque'), campoMudou('centavos')] } }],
      { fullDocument: 'updateLookup', maxAwaitTimeMS: 500, ...(marcador && { resumeAfter: marcador.token as ResumeToken }) },
    )
    try {
      while (!parar.aborted) {
        const mudanca = await fluxo.tryNext()
        if (mudanca && 'fullDocument' in mudanca && mudanca.fullDocument) {
          const { _id, nome, centavos, estoque } = mudanca.fullDocument
          await tratar({ produto: _id, nome, centavos, estoque })
        }
        // Trata primeiro, marca depois: numa queda, a mudança se repete em vez de sumir.
        if (leitor) await marcadores.updateOne({ _id: leitor }, { $set: { token: fluxo.resumeToken } }, { upsert: true })
      }
    } finally {
      await fluxo.close()
    }
  },
})
```

- **O `$match`** roda no banco. Uma avaliação nova não acorda ninguém, porque só preço e estoque interessam.
- **`updateLookup`** traz o documento inteiro, como ele está **agora**. Se o estoque mudou três vezes em um segundo, as três notícias podem trazer o último número. Para tela e aviso, é o que queremos.
- **O marcador anda mesmo sem novidade.** O diário do banco tem tamanho limitado, e as páginas antigas são apagadas. Um marcador parado há dias apontaria para uma página que não existe mais.

## Quem está esperando

```ts src/infra/interessados-no-mongo.ts
import type { Interessados } from '../aplicacao/portas.ts'
import type { Banco } from './banco.ts'

export const interessadosNoMongo = ({ interessados }: Banco): Interessados => ({
  async registrar(produto, cliente) {
    await interessados.updateOne({ _id: `${produto}|${cliente}` }, { $set: { produto, cliente }, $setOnInsert: { desde: new Date() } }, { upsert: true })
  },
  doProduto: (produto) => interessados.find({ produto }, { projection: { _id: 0, cliente: 1, desde: 1 } }).toArray(),
  async retirar(produto, cliente) {
    await interessados.deleteOne({ _id: `${produto}|${cliente}` })
  },
})
```

```ts src/infra/mensageiro-http.ts
import type { Mensageiro } from '../aplicacao/portas.ts'

export const mensageiroPorHttp = (url: string): Mensageiro => ({
  async avisar(chave, cliente, texto) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': chave },
      body: JSON.stringify({ cliente, texto }),
      signal: AbortSignal.timeout(5_000),
    })
    if (!res.ok) throw new Error(`O serviço de mensagens respondeu ${res.status}`)
  },
})
```

O `_id` do interesse junta produto e cliente: clicar cinco vezes em "avise-me" deixa um registro só. A data `desde` entra na chave do aviso. Assim, a mesma pessoa pode pedir de novo meses depois, e o serviço de mensagens não confunde com uma repetição.

O limite de 5 segundos existe porque serviço de fora trava. Sem ele, o zelador ficaria parado numa resposta que não vem.

## O servidor e as telas

```ts src/http/servidor.ts
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { Loja } from '../aplicacao/loja.ts'
import type { Interessados, Mudanca } from '../aplicacao/portas.ts'
import { RegraQuebrada } from '../dominio/produto.ts'

const STATUS: Partial<Record<RegraQuebrada['motivo'], number>> = { inexistente: 404, 'sem-estoque': 409, repetida: 409, vencido: 410 }

function json(res: ServerResponse, status: number, corpo: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(corpo))
}

async function ler(req: IncomingMessage) {
  let texto = ''
  for await (const pedaco of req.setEncoding('utf8')) if ((texto += pedaco).length > 20_000) throw new RegraQuebrada('pedido')
  try {
    return JSON.parse(texto)
  } catch {
    throw new RegraQuebrada('pedido')
  }
}

export function criarServidor(loja: Loja, interessados: Interessados) {
  const telas = new Set<ServerResponse>()

  const servidor = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url ?? '/', 'http://loja')
    const [, area, id, acao] = pathname.split('/').map(decodeURIComponent)
    try {
      switch (`${req.method} ${area}${acao ? `/${acao}` : ''}`) {
        case 'GET busca': {
          // /busca/tenis?cor=azul&cor=preto&tamanho=42&depois=19990,p-17
          const filtros: Record<string, string[]> = {}
          for (const [nome, valor] of searchParams) if (nome !== 'depois') (filtros[nome] ??= []).push(valor)
          const corte = searchParams.get('depois')?.match(/^(\d+),(.+)$/)
          return json(res, 200, await loja.buscar({ categoria: id, filtros, ...(corte && { depois: { centavos: Number(corte[1]), _id: corte[2] } }) }))
        }
        case 'GET produtos':
          return json(res, 200, await loja.pagina(id))
        case 'PUT produtos':
          return json(res, 200, await loja.cadastrar({ ...(await ler(req)), _id: id }))
        case 'POST produtos/avaliacoes':
          return json(res, 201, await loja.avaliar({ ...(await ler(req)), produto: id }))
        case 'POST produtos/interessados':
          return json(res, 201, await interessados.registrar(id, String((await ler(req)).cliente)))
        case 'PUT pedidos': {
          const { cliente, itens } = await ler(req)
          return json(res, 201, await loja.reservar(id, String(cliente), itens))
        }
        case 'POST pedidos/pagamento':
          return json(res, 200, await loja.pagar(id))
        case 'GET ao-vivo':
          res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }).write('retry: 2000\n\n')
          telas.add(res)
          return void res.on('close', () => telas.delete(res))
        default:
          return json(res, 404, { erro: 'Endereço não encontrado' })
      }
    } catch (erro) {
      if (erro instanceof RegraQuebrada) return json(res, STATUS[erro.motivo] ?? 400, { erro: erro.message })
      console.error(erro)
      if (!res.headersSent) json(res, 500, { erro: 'Erro interno' })
    }
  })

  return {
    servidor,
    publicar(mudanca: Mudanca) {
      const aviso = `data: ${JSON.stringify(mudanca)}\n\n`
      for (const tela of telas) tela.writableLength > 64 * 1024 ? tela.destroy() : tela.write(aviso)
    },
    async fechar() {
      for (const tela of telas) tela.end()
      await new Promise((pronto) => servidor.close(pronto))
    },
  }
}
```

O endereço `/ao-vivo` usa **SSE**, uma resposta HTTP que nunca termina e vai recebendo linhas. O navegador reconecta sozinho.

Uma tela num celular sem sinal não consome nada, e as mensagens se acumulariam na memória do servidor. Por isso, quem passa de 64 KB pendentes é **desconectado**. Quando voltar, recarrega e fica em dia.

## A queda, no teste

```ts testes/mudancas.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { avisarInteressados } from '../src/aplicacao/loja.ts'
import { interessadosNoMongo } from '../src/infra/interessados-no-mongo.ts'
import { mudancasNoMongo } from '../src/infra/mudancas-no-mongo.ts'
import { banco, loja, tenis } from './base.ts'

test('o produto volta com o zelador fora do ar, e o aviso sai quando ele volta', async () => {
  const enviados: string[] = []
  const tratar = avisarInteressados(interessadosNoMongo(banco), { avisar: async (_chave, cliente) => void enviados.push(cliente) })
  const turno = async (fazer: () => Promise<unknown>) => {
    const parar = new AbortController()
    const fim = mudancasNoMongo(banco, 'zelador').acompanhar(tratar, parar.signal)
    await esperar(700)
    await fazer()
    await esperar(700)
    parar.abort()
    await fim
  }

  await turno(() => loja.cadastrar(tenis('t1', { estoque: 0 })))
  await interessadosNoMongo(banco).registrar('t1', 'ana')
  await banco.produtos.updateOne({ _id: 't1' }, { $set: { estoque: 5 } }) // ninguém está olhando
  assert.deepEqual(enviados, [])

  await turno(async () => {})
  assert.deepEqual(enviados, ['ana'])
})
```

O produto volta quando o zelador está desligado. No segundo turno ninguém mexe em nada, e mesmo assim a Ana é avisada, porque o marcador apontava para antes da mudança.

Fizemos o mesmo com os contêineres, e o serviço de mensagens ainda recusou o primeiro envio. Este é o registro:

```text
zelador-1  | Zelador a postos
zelador-1  | Mudanças: O serviço de mensagens respondeu 503
vizinhos-1  | recusado {"cliente":"bia","texto":"Tênis Vento voltou, com 1 unidades."}
vizinhos-1  | enviado {"cliente":"bia","texto":"Tênis Vento voltou, com 1 unidades."}
```

> [!nao] Salvar o marcador antes de tratar
>
> Parece organizado: "já anotei, agora faço". Se o programa cair entre as duas coisas, a mudança está marcada como lida e ninguém a leu. Trate, depois marque, e faça o tratamento suportar repetição.

> [!atencao] O marcador tem prazo de validade
>
> Se o zelador ficar desligado por mais tempo do que o diário do banco guarda, o marcador deixa de valer e o MongoDB responde com erro. Este projeto registra o erro e continua tentando, sem se recuperar sozinho. Ponha um alerta nele. O conserto é apagar o marcador e passar uma vez pela lista de interessados.
