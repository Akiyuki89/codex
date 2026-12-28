> [!definicao]
>
> O **contrato** é a lista do que se pode pedir: caminho, entrada, saída e se é seguro repetir. Daqui saem o servidor e o **cliente**, e os dois não têm como discordar.

> [!analogia] A partida de duplas
>
> No tênis de duplas, os parceiros combinam antes: “bola no meio é minha”. Se cada um tiver uma ideia diferente, os dois ficam olhando a bola passar. O combinado é **um só**, dito uma vez, e vale para os dois lados da quadra.

```animacao
bola-no-meio-typescript
```

## A lista de rotas

```ts src/contrato/contrato.ts
import type { Centavos } from '../dominio/medidas.ts'
import { type De, type Esquema, lista } from './esquema.ts'
import { contratacao, cotacao, envio, evento, pacote } from './formas.ts'

export interface Rota {
  metodo: 'GET' | 'POST'
  caminho: `/${string}`
  /** Repetir o pedido não causa um segundo efeito. */
  repetivel: boolean
  entrada?: Esquema<any>
  saida: Esquema<any>
}

/** A lista de rotas. O servidor, o cliente e os tipos saem daqui. */
export const contrato = {
  cotar: { metodo: 'POST', caminho: '/cotacoes', repetivel: true, entrada: pacote, saida: lista(cotacao) },
  cotarLote: {
    metodo: 'POST',
    caminho: '/cotacoes/lote',
    repetivel: true,
    entrada: lista(pacote, { min: 1, max: 2000 }),
    saida: lista(lista(cotacao), { max: 2000 }),
  },
  contratar: { metodo: 'POST', caminho: '/envios', repetivel: true, entrada: contratacao, saida: envio },
  consultar: { metodo: 'GET', caminho: '/envios/:id', repetivel: true, saida: envio },
  registrar: { metodo: 'POST', caminho: '/envios/:id/eventos', repetivel: false, entrada: evento, saida: envio },
} as const satisfies Record<string, Rota>

export type Contrato = typeof contrato

export type Recusa =
  | { tipo: 'nao-existe' }
  | { tipo: 'servico-nao-atende' }
  | { tipo: 'preco-mudou'; preco: Centavos }
  | { tipo: 'pedido-ja-usado' }
  | { tipo: 'fora-de-hora'; situacao: string }

export type Resultado<T, F = Recusa> = { ok: true; valor: T } | { ok: false; falha: F }

/** '/envios/:id/eventos' vira 'id'. A conta é feita pelo compilador, letra por letra. */
export type Parametros<C extends string> = C extends `${string}:${infer P}/${infer Resto}`
  ? P | Parametros<`/${Resto}`>
  : C extends `${string}:${infer P}`
    ? P
    : never

/** Os argumentos de uma rota: primeiro os do caminho, depois o corpo. Cada um só aparece se existir. */
export type Argumentos<R extends Rota> = [
  ...([Parametros<R['caminho']>] extends [never] ? [] : [caminho: Record<Parametros<R['caminho']>, string>]),
  ...(R extends { entrada: Esquema<infer E> } ? [corpo: E] : []),
]

/** O mesmo contrato visto como um conjunto de funções, com a falha que cada lado conhece. */
export type Funcoes<C extends Record<string, Rota>, F, Espera extends boolean> = {
  [N in keyof C]: (...args: Argumentos<C[N]>) => Espera extends true
    ? Promise<Resultado<De<C[N]['saida']>, F>>
    : Resultado<De<C[N]['saida']>, F>
}
```

O compilador faz contas com texto. Acompanhe `Parametros<'/envios/:id/eventos'>`:

**Do caminho ao parâmetro**

```fluxo
O texto tem um : seguido de algo e de uma /? Tem
O "algo" é id: guarde
Sobrou /eventos: repita a pergunta
Não há mais dois-pontos: acabou
Resultado: o tipo 'id'
```

`Argumentos` usa essa resposta para montar a lista de argumentos. `consultar` pede só o caminho, `cotar` só o corpo, e `registrar`, os dois.

## O cliente

```ts src/cliente/cliente.ts
import { setTimeout as esperar } from 'node:timers/promises'
import type { Contrato, Funcoes, Recusa, Rota } from '../contrato/contrato.ts'
import { ler } from '../contrato/esquema.ts'

export type Falha =
  | Recusa
  | { tipo: 'pedido-invalido'; erros: string[] }
  | { tipo: 'resposta-estranha'; erros: string[] }
  | { tipo: 'sem-resposta'; tentativas: number }

interface Opcoes {
  prazoMs?: number
  tentativas?: number
  fetch?: typeof fetch
}

/** Um cliente para qualquer contrato. As funções e os tipos vêm da lista de rotas. */
export function criarCliente<C extends Record<string, Rota> = Contrato>(contrato: C, base: string, opcoes: Opcoes = {}) {
  const { prazoMs = 2000, tentativas = 3, fetch: buscar = fetch } = opcoes

  async function chamar(rota: Rota, argumentos: unknown[]) {
    const comCaminho = rota.caminho.includes(':')
    const nomes = (comCaminho ? argumentos[0] : {}) as Record<string, string>
    const caminho = rota.caminho.replace(/:(\w+)/g, (_, nome) => encodeURIComponent(nomes[nome]!))
    const corpo = rota.entrada ? { body: JSON.stringify(argumentos.at(-1)), headers: { 'content-type': 'application/json' } } : {}
    const vezes = rota.repetivel ? tentativas : 1

    for (let vez = 1; vez <= vezes; vez++) {
      if (vez > 1) await esperar(Math.random() * 100 * 2 ** vez)
      try {
        const res = await buscar(base + caminho, { method: rota.metodo, signal: AbortSignal.timeout(prazoMs), ...corpo })
        if (res.status >= 500) continue
        const dado: any = await res.json()
        if (res.status === 400 || res.status === 413) return { ok: false, falha: { tipo: 'pedido-invalido', erros: dado.erros } }
        if (!res.ok) return { ok: false, falha: dado }
        const lido = ler(rota.saida, dado)
        return lido.ok ? lido : { ok: false, falha: { tipo: 'resposta-estranha', erros: lido.erros } }
      } catch {} // caiu, demorou ou veio cortado: a próxima volta tenta de novo, se puder
    }
    return { ok: false, falha: { tipo: 'sem-resposta', tentativas: vezes } }
  }

  const funcoes = Object.entries(contrato).map(([nome, rota]) => [nome, (...argumentos: unknown[]) => chamar(rota, argumentos)])
  return Object.fromEntries(funcoes) as Funcoes<C, Falha, true>
}
```

Quem usa vê funções comuns, com o editor completando tudo:

```ts exemplo.ts
const frete = criarCliente(contrato, 'https://frete.exemplo')
const r = await frete.contratar({ pedido: 'loja-81', servico: 'economico', precoVisto, pacote })
if (r.ok) console.log(r.valor.id)
else if (r.falha.tipo === 'preco-mudou') mostrarPrecoNovo(r.falha.preco)
```

`r.falha.preco` só existe depois de conferir o `tipo`. Ler `r.valor` sem olhar `r.ok` não compila.

## Repetir sem medo

Quando a rede cai, o cliente não sabe se o servidor recebeu. Cada rota diz o que fazer:

| Rota | Repetir? | Por quê |
| --- | --- | --- |
| `cotar` | Sim | É só uma conta |
| `contratar` | Sim | O número do pedido faz a repetição devolver o mesmo envio |
| `registrar` | Não | “Entregue” duas vezes seria recusado, e a resposta confundiria |

Para `registrar`, a resposta honesta é `sem-resposta`. Quem chamou consulta o envio e decide. A espera entre as tentativas é sorteada, para mil clientes não voltarem no mesmo instante.

## O servidor

```ts src/http/servidor.ts
import { type IncomingMessage, type ServerResponse, createServer } from 'node:http'
import type { Funcoes, Recusa, Rota } from '../contrato/contrato.ts'
import { ler } from '../contrato/esquema.ts'

const LIMITE = 1024 * 1024

/** Esqueceu uma recusa nova? O Record exige todas. */
const STATUS: Record<Recusa['tipo'], number> = {
  'nao-existe': 404,
  'servico-nao-atende': 422,
  'preco-mudou': 409,
  'pedido-ja-usado': 409,
  'fora-de-hora': 409,
}

class ErroHttp extends Error {
  readonly status: number
  readonly corpo: object
  constructor(status: number, corpo: object) {
    super(String(status))
    this.status = status
    this.corpo = corpo
  }
}

async function lerCorpo(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = []
  let tamanho = 0
  for await (const pedaco of req as AsyncIterable<Buffer>) {
    tamanho += pedaco.length
    if (tamanho > LIMITE) throw new ErroHttp(413, { erros: ['corpo: grande demais'] })
    pedacos.push(pedaco)
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString())
  } catch {
    throw new ErroHttp(400, { erros: ['corpo: JSON inválido'] })
  }
}

/** Compara o caminho pedaço por pedaço e devolve o que casou com `:nome`. */
function casar(caminho: string, pedido: string): Record<string, string> | null {
  const [molde, partes] = [caminho.split('/'), pedido.split('/')]
  if (molde.length !== partes.length) return null
  const achados: Record<string, string> = {}
  for (const [i, m] of molde.entries()) {
    if (m.startsWith(':')) achados[m.slice(1)] = partes[i]!
    else if (m !== partes[i]) return null
  }
  return achados
}

/** Serve qualquer contrato. As funções recebidas têm de cobrir todas as rotas. */
export function criarServidor<C extends Record<string, Rota>>(contrato: C, funcoes: Funcoes<C, Recusa, false>) {
  async function atender(req: IncomingMessage): Promise<[number, unknown]> {
    const pedido = new URL(req.url!, 'http://x').pathname
    for (const [nome, rota] of Object.entries(contrato)) {
      const caminho = rota.metodo === req.method ? casar(rota.caminho, pedido) : null
      if (!caminho) continue
      const argumentos: unknown[] = rota.caminho.includes(':') ? [caminho] : []
      if (rota.entrada) {
        const lido = ler(rota.entrada, await lerCorpo(req))
        if (!lido.ok) throw new ErroHttp(400, { erros: lido.erros.slice(0, 20) })
        argumentos.push(lido.valor)
      }
      // O tipo de cada função foi conferido na entrada; dentro do laço ele já não é conhecido.
      const resultado = (funcoes[nome] as (...a: unknown[]) => { ok: true; valor: unknown } | { ok: false; falha: Recusa })(...argumentos)
      return resultado.ok ? [200, resultado.valor] : [STATUS[resultado.falha.tipo], resultado.falha]
    }
    throw new ErroHttp(404, { erros: ['caminho: não existe'] })
  }

  return createServer(async (req, res: ServerResponse) => {
    let resposta: [number, unknown]
    try {
      resposta = await atender(req)
    } catch (erro) {
      if (!(erro instanceof ErroHttp)) console.error(erro)
      resposta = erro instanceof ErroHttp ? [erro.status, erro.corpo] : [500, { erros: ['erro interno'] }]
    }
    res.writeHead(resposta[0], { 'content-type': 'application/json' }).end(JSON.stringify(resposta[1]))
  })
}
```

Ele percorre o contrato, confere a entrada, chama a função e traduz a recusa em status. O `Record<Recusa['tipo'], number>` obriga a dar um status a **toda** recusa que existir.

Há duas conversões com `as` neste arquivo e no cliente. Dentro de um laço sobre rotas diferentes, o compilador perde o fio de qual função combina com qual entrada. A garantia continua do lado de fora, na assinatura. É um bom lugar para um `as`: **poucos, comentados e cercados de testes**.

> [!nao] Copiar os tipos à mão para o cliente
>
> No começo são iguais. Um dia o servidor troca `prazo` por `prazoDias`, e o cliente continua compilando, com `undefined` na tela. Se os dois não podem importar o mesmo arquivo, publique o contrato como um pacote ou gere os tipos a partir dele.

> [!atencao] E quando o cliente é de outra linguagem?
>
> Este contrato só fala TypeScript. Para clientes em Go ou Python, descreva a API em OpenAPI ou use [gRPC](/tecnologias/grpc). Outra opção pronta, no mesmo espírito deste artigo, é o tRPC.
