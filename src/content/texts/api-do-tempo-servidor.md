> [!definicao]
>
> **Limite de taxa** (*rate limit*, em inglês) é um teto de pedidos por cliente num período. Quem passa dele recebe **429**, "pedidos demais", com o tempo de espera.

> [!analogia] As fichas do parque
>
> Cada criança ganha um pote com trinta fichas. Cada volta no brinquedo gasta uma, e **dez novas caem no pote por segundo**. Dá para gastar tudo de uma vez numa tarde animada. Depois, é no ritmo do pote. E o brinquedo tem lotação, com ficha ou sem.

```animacao
fichas-do-parque-api-tempo
```

## O balde

```ts src/http/limites.ts
import { Recentes } from '../infra/recentes.ts'

/** Cada cliente tem um balde de fichas que enche sozinho. Cada pedido gasta uma. */
export class LimitePorCliente {
  readonly #baldes = new Recentes<{ fichas: number; em: number }>(10_000)
  readonly #porSegundo: number
  readonly #lotacao: number
  readonly #agora: () => number

  constructor({ porSegundo = 10, lotacao = 30, agora = Date.now } = {}) {
    this.#porSegundo = porSegundo
    this.#lotacao = lotacao
    this.#agora = agora
  }

  /** Zero quer dizer "pode passar". Outro número é quantos segundos esperar. */
  gastar(cliente: string): number {
    const agora = this.#agora()
    const balde = this.#baldes.obter(cliente, () => ({ fichas: this.#lotacao, em: agora }))
    balde.fichas = Math.min(this.#lotacao, balde.fichas + ((agora - balde.em) / 1000) * this.#porSegundo)
    balde.em = agora
    if (balde.fichas < 1) return Math.ceil((1 - balde.fichas) / this.#porSegundo)
    balde.fichas--
    return 0
  }
}
```

Ninguém fica pondo fichas nos baldes. Quando o cliente volta, calculamos quantas **teriam caído** desde a última visita. Dez mil baldes parados não custam nada além de memória.

E a memória tem teto. Um atacante pode aparecer com um milhão de endereços, então o mapa tem lotação:

```ts src/infra/recentes.ts
/** Um mapa com lotação: quando enche, sai quem está há mais tempo sem ser usado. */
export class Recentes<V> {
  readonly #mapa = new Map<string, V>()
  readonly #lotacao: number

  constructor(lotacao: number) {
    this.#lotacao = lotacao
  }

  obter(chave: string, criar: () => V): V {
    const valor = this.#mapa.has(chave) ? this.#mapa.get(chave)! : criar()
    this.#mapa.delete(chave)
    this.#mapa.set(chave, valor) // volta para o fim da fila
    if (this.#mapa.size > this.#lotacao) this.#mapa.delete(this.#mapa.keys().next().value!)
    return valor
  }

  esquecer(chave: string) {
    this.#mapa.delete(chave)
  }
}
```

O `Map` do JavaScript lembra a ordem em que as chaves entraram. Tirar e pôr de novo leva a chave para o fim, e a primeira da fila é sempre a menos usada. A mesma classe guarda as respostas comprimidas.

## O servidor

```ts src/http/servidor.ts
import { createServer, type IncomingMessage, type OutgoingHttpHeaders, type ServerResponse } from 'node:http'
import type { Consulta } from '../aplicacao/consulta.ts'
import { montarPainel } from '../aplicacao/painel.ts'
import { PRAZOS } from '../dominio/leitura.ts'
import { nomesDosFormatos } from './formatos.ts'
import { LimitePorCliente } from './limites.ts'
import { escolher } from './negociacao.ts'
import { codificacoes, jaTem, regraDeCache, representar } from './representacao.ts'

export interface Opcoes {
  consulta: Consulta
  estacoes: readonly string[]
  prazo?: number
  limite?: LimitePorCliente
  maisPedidosJuntos?: number
}

/** Um problema que o cliente entende, no formato application/problem+json. */
class Problema extends Error {
  readonly status: number
  readonly cabecalhos: OutgoingHttpHeaders
  constructor(status: number, titulo: string, cabecalhos: OutgoingHttpHeaders = {}) {
    super(titulo)
    this.status = status
    this.cabecalhos = cabecalhos
  }
}

export function criarServidor({ consulta, estacoes, prazo = 900, limite = new LimitePorCliente(), maisPedidosJuntos = 500 }: Opcoes) {
  const conhecidas = new Set(estacoes)
  let emCurso = 0

  function estacoesPedidas(url: URL): string[] {
    const [, versao, recurso, id, resto] = url.pathname.split('/')
    if (versao !== 'v1' || recurso !== 'tempo' || resto !== undefined) throw new Problema(404, 'Endereço desconhecido')
    const pedidas = id || url.searchParams.get('estacoes')
    if (!pedidas) return [...estacoes]
    // Em ordem e sem repetir: "b,a,a" e "a,b" são a mesma resposta guardada.
    const nomes = [...new Set(pedidas.split(','))].sort()
    const estranha = nomes.find((n) => !conhecidas.has(n))
    if (estranha !== undefined) throw new Problema(404, 'Estação desconhecida', { 'cache-control': 'public, max-age=60' })
    return nomes
  }

  async function responder(req: IncomingMessage, res: ServerResponse) {
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new Problema(405, 'Só leitura', { allow: 'GET, HEAD' })
    const url = URL.parse(req.url ?? '/', 'http://local')
    if (!url) throw new Problema(400, 'Endereço inválido')
    if (url.pathname === '/saude') return res.writeHead(200, { 'cache-control': 'no-store' }).end('ok')

    const espera = limite.gastar(req.socket.remoteAddress ?? '')
    if (espera > 0) throw new Problema(429, 'Pedidos demais', { 'retry-after': String(espera) })

    const nomes = estacoesPedidas(url)
    const formato = escolher(req.headers.accept ?? '*/*', nomesDosFormatos)
    if (!formato) throw new Problema(406, `Formatos disponíveis: ${nomesDosFormatos.join(', ')}`, { vary: 'Accept' })
    const codificacao = escolher(String(req.headers['accept-encoding'] ?? ''), codificacoes) ?? 'identity'

    const painel = await montarPainel(consulta, nomes, prazo)
    if (painel.leituras.length === 0) throw new Problema(503, 'Nenhuma estação respondeu', { 'retry-after': '5' })

    const pronta = await representar(painel, formato, codificacao)
    res.setHeaders(
      new Headers({
        etag: pronta.etag,
        'cache-control': regraDeCache(painel),
        age: String(painel.idade),
        vary: 'Accept, Accept-Encoding',
        'cache-status': painel.daGaveta ? `tempo; hit; ttl=${PRAZOS.fresca - painel.idade}` : 'tempo; fwd=miss',
      }),
    )
    if (jaTem(req.headers['if-none-match'], pronta.etag)) return res.writeHead(304).end()
    if (pronta.codificacao !== 'identity') res.setHeader('content-encoding', pronta.codificacao)
    res.writeHead(200, { 'content-type': `${formato}; charset=utf-8`, 'content-length': pronta.corpo.length })
    res.end(req.method === 'HEAD' ? undefined : pronta.corpo)
  }

  const servidor = createServer({ maxHeaderSize: 8 * 1024, headersTimeout: 5_000, requestTimeout: 10_000, keepAliveTimeout: 10_000 }, async (req, res) => {
    res.setHeader('x-content-type-options', 'nosniff')
    emCurso++
    res.once('close', () => emCurso--)
    try {
      if (emCurso > maisPedidosJuntos) throw new Problema(503, 'Servidor cheio', { 'retry-after': '1' })
      await responder(req, res)
    } catch (erro) {
      const p = erro instanceof Problema ? erro : new Problema(500, 'Erro interno')
      if (p !== erro) console.error(erro)
      res.writeHead(p.status, { 'cache-control': 'no-store', 'content-type': 'application/problem+json', ...p.cabecalhos })
      res.end(JSON.stringify({ title: p.message, status: p.status }))
    }
  })
  return servidor
}
```

Para onde olhar:

- **A ordem das conferências.** Lotação, método, endereço, fichas, formato. O que é barato vem antes, e as estações só são consultadas no fim.
- **`conhecidas` é a lista de convidados.** Só nomes da casa chegam à rede. Sem isso, qualquer nome inventado viraria uma pergunta às estações e um lugar ocupado na memória.
- **`emCurso` diminui em `close`**, que dispara também quando o cliente fecha a janela no meio. Diminuir só no fim da resposta faria o contador crescer para sempre.
- **Erro inesperado vira 500 sem detalhes.** O detalhe vai para o registro do servidor. Mensagem interna na resposta ajuda quem quer invadir.

## Dizer não

| Código | Quando | O que ajuda o cliente |
| --- | --- | --- |
| 404 | Estação que não existe | Pode guardar por 60 segundos |
| 405 | `POST` numa API de leitura | `Allow: GET, HEAD` |
| 406 | Formato que não temos | A lista dos que temos |
| 429 | Acabaram as fichas | `Retry-After` com os segundos |
| 503 | Lotado, ou nenhuma estação respondeu | `Retry-After` |

O corpo é sempre `application/problem+json`, um formato combinado para erros. O programa do outro lado trata todos com o mesmo código.

## Os limites do próprio Node

`createServer` recebe quatro números. **`headersTimeout`** e **`requestTimeout`** cortam quem abre uma conexão e manda uma letra por minuto só para ocupá-la. **`maxHeaderSize`** recusa cabeçalhos gigantes. **`keepAliveTimeout`** fecha conexões paradas.

## Sair com educação

Quando chega o aviso de desligar, `servidor.close` para de aceitar gente nova e termina o que começou. Mandamos o sinal com um pedido em andamento, e o processo saiu com código 0. Se algo travar, em dez segundos ele sai de qualquer jeito.

> [!nao] Limitar por endereço atrás de um proxy
>
> Com um balanceador na frente, `remoteAddress` é o dele, e todos os clientes dividem um balde só. Nesse caso, leia o endereço do cabeçalho `Forwarded` ou `X-Forwarded-For`, mas **só se veio do seu proxy**. Qualquer um pode escrever esses cabeçalhos.

> [!atencao] Limite na memória é por processo
>
> Com quatro cópias do servidor, cada cliente tem quatro baldes. Para proteger o servidor, serve. Para cobrar por uso, não: aí a conta precisa ser uma só, num lugar dividido.
