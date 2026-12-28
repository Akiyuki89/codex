> [!definicao]
>
> Um **conflito** acontece quando duas pessoas partem do mesmo valor e chegam a valores diferentes. Ana leu “Pintar muro” e escreveu “Pintar muro azul”. Bia leu o mesmo e escreveu “Pintar muro verde”. Um dos dois vai ceder, e **alguém precisa saber disso**.

> [!analogia] A receita da avó no caderno da família
>
> Dois netos corrigem a mesma receita. Um acerta o **sal**, outro acerta o **forno**: as duas correções entram. Se os dois mexerem no sal, a avó não escolhe no escuro. Ela mostra ao segundo o que está escrito agora e pergunta: “quer mesmo trocar?”.

```animacao
receita-da-avo-react
```

## Três saídas possíveis

| Estratégia | O que acontece | Quando serve |
| --- | --- | --- |
| Vale o último | O segundo apaga o primeiro, em silêncio | Posição do cursor, rascunho |
| Vale o primeiro | O segundo recebe um erro e perde o que fez | Quase nunca |
| **Comparar e perguntar** | Soma o que dá; no resto, avisa e oferece refazer | O nosso caso |

A regra cabe em uma linha, em `decidir`: o valor atual é igual ao `antes` da operação? Então ninguém mexeu nesse campo, e ela entra.

## O servidor

```ts servidor/servidor.ts
import { createServer, type ServerResponse } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { gzip as gzipCb } from 'node:zlib'
import { promisify } from 'node:util'
import { aplicar, COLUNAS, decidir, valida } from '../src/dominio/quadro.ts'
import type { Cartao, Operacao, Resposta } from '../src/dominio/quadro.ts'

const gzip = promisify(gzipCb)
const TIPOS: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }
const SERVICOS = ['Assentar piso', 'Pintar parede', 'Trocar fiação', 'Instalar porta', 'Rebocar muro', 'Ligar o esgoto']

/** Cartões de mentira, espalhados pelas colunas e sempre iguais. */
export function semear(quantos: number): Cartao[] {
  return Array.from({ length: quantos }, (_, i) => ({
    id: `c${i + 1}`,
    titulo: `${SERVICOS[i % SERVICOS.length]} da casa ${i + 1}`,
    lugar: { coluna: COLUNAS[i % COLUNAS.length], ordem: `${(i + 1).toString(36).padStart(5, '0')}i` },
    versao: i + 1,
  }))
}

export function criarServidor(iniciais: Cartao[], pasta = 'dist') {
  const cartoes = new Map(iniciais.map((c) => [c.id, c]))
  const respondidas = new Map<string, Resposta>() // a mesma operação, repetida, recebe a mesma resposta
  const ouvintes = new Set<ServerResponse>()
  let versao = iniciais.length

  function processar(op: Operacao): Resposta {
    const repetida = respondidas.get(op.id)
    if (repetida) return repetida
    const atual = cartoes.get(op.cartao) ?? null
    let resposta: Resposta = { op: op.id, situacao: 'invalida', cartao: atual }
    if (atual && valida(op)) {
      const situacao = decidir(atual, op)
      const cartao = situacao === 'aceita' ? { ...aplicar(atual, op), versao: ++versao } : atual
      cartoes.set(cartao.id, cartao)
      resposta = { op: op.id, situacao, cartao }
    }
    respondidas.set(op.id, resposta)
    return resposta
  }

  async function responder(res: ServerResponse, status: number, dados: unknown) {
    const corpo = await gzip(JSON.stringify(dados))
    res.writeHead(status, { 'content-type': 'application/json', 'content-encoding': 'gzip', 'cache-control': 'no-store' }).end(corpo)
  }

  const servidor = createServer(async (req, res) => {
    const url = new URL(req.url!, 'http://local')
    try {
      if (url.pathname === '/api/quadro') {
        const depois = Number(url.searchParams.get('depois')) || 0
        return await responder(res, 200, { versao, cartoes: [...cartoes.values()].filter((c) => c.versao > depois) })
      }
      if (url.pathname === '/api/operacoes' && req.method === 'POST') {
        let texto = ''
        for await (const pedaco of req) if ((texto += pedaco).length > 200_000) return await responder(res, 413, {})
        const lote = JSON.parse(texto) as Operacao[]
        const antes = versao
        const respostas = lote.slice(0, 50).map(processar)
        if (versao > antes) for (const ouvinte of ouvintes) ouvinte.write(`data: ${versao}\n\n`)
        return await responder(res, 200, respostas)
      }
      if (url.pathname === '/api/ao-vivo') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }).write(': oi\n\n')
        ouvintes.add(res)
        return void res.on('close', () => ouvintes.delete(res))
      }
      const arquivo = url.pathname === '/' ? '/index.html' : url.pathname // a URL já chega sem ".."
      const corpo = await readFile(join(pasta, arquivo))
      const fixo = url.pathname.startsWith('/assets/') // o nome muda quando o conteúdo muda
      res.writeHead(200, {
        'content-type': TIPOS[extname(arquivo)] ?? 'application/octet-stream',
        'cache-control': fixo ? 'public, max-age=31536000, immutable' : 'no-cache',
        'content-encoding': 'gzip',
      })
      res.end(await gzip(corpo))
    } catch (erro) {
      const status = (erro as NodeJS.ErrnoException).code === 'ENOENT' ? 404 : 400
      if (!res.headersSent) await responder(res, status, {})
    }
  })
  return { servidor, fechar: () => (servidor.closeAllConnections(), servidor.close()) }
}
```

```ts servidor/main.ts
import { criarServidor, semear } from './servidor.ts'

const { PORT = '4000', CARTOES = '10000', HOST = '127.0.0.1' } = process.env
const { servidor, fechar } = criarServidor(semear(Number(CARTOES)))
servidor.listen(Number(PORT), HOST, () => console.log(`Quadro de obras em http://localhost:${PORT}`))
for (const sinal of ['SIGTERM', 'SIGINT']) process.once(sinal, fechar)
```

Três detalhes sustentam o resto:

- **`respondidas`** torna a operação *idempotente*: repetir não muda nada. Se a resposta se perdeu no caminho, a fila envia de novo, e o servidor devolve a resposta que já tinha dado.
- **`versao`** é um contador do quadro inteiro. Cada cartão guarda o número de quando mudou. “Me dê o que veio depois do 10.412” é um filtro.
- **O aviso ao vivo é um cutucão.** Ele manda só o número, e cada tela busca o que lhe falta. Quem perdeu dez avisos recupera tudo em um pedido.

## O lado do navegador

```ts src/infra/servidor-http.ts
import type { Novidades, Servidor } from '../aplicacao/portas.ts'
import type { Resposta } from '../dominio/quadro.ts'

export function servidorHttp(origem = ''): Servidor {
  async function pedir<T>(caminho: string, opcoes?: RequestInit): Promise<T> {
    // Sem prazo, uma rede que emudeceu seguraria a fila para sempre.
    const res = await fetch(origem + caminho, { ...opcoes, signal: AbortSignal.timeout(15_000) })
    if (!res.ok) throw new Error(`O servidor respondeu ${res.status}`)
    return res.json() as Promise<T>
  }
  return {
    buscar: (versao) => pedir<Novidades>(`/api/quadro?depois=${versao}`),
    enviar: (lote) =>
      pedir<Resposta[]>('/api/operacoes', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(lote),
      }),
  }
}
```

O prazo de 15 segundos importa numa obra. O celular às vezes acha que tem sinal, a conexão abre, e nada chega. Sem prazo, a fila esperaria para sempre por uma resposta que não vem.

## A prova

```ts testes/regras.test.ts
test('recusado pelo servidor, o cartão volta ao valor de lá e oferece uma nova tentativa', () => {
  const loja = novaLoja()
  loja.renomear('c1', loja.cartao('c1').titulo, 'Meu nome')
  const deOutro = { ...semear(1)[0], titulo: 'Nome da Bia', versao: 21 }
  loja.resolver([{ op: 'op1', situacao: 'conflito', cartao: deOutro }])
  assert.equal(loja.cartao('c1').titulo, 'Nome da Bia')
  loja.avisos()[0].tentar!()
  assert.equal(loja.cartao('c1').titulo, 'Meu nome')
  assert.equal(loja.pendentes()[0].antes, 'Nome da Bia')
```

O último trecho clica em “Usar a minha”. A operação nova leva `antes: 'Nome da Bia'`, que é o valor atual, e por isso passa.

> [!nao] Comparar relógios
>
> “Vence a hora mais recente” falha quando o celular de alguém está dez minutos adiantado: ele ganha sempre. Aqui a ordem é a de **chegada ao servidor**, e a comparação é com o valor visto.

> [!atencao] E um texto longo?
>
> Para duas pessoas digitando no mesmo parágrafo, perguntar a cada letra seria insuportável. Editores de texto usam *CRDT*, uma estrutura que junta as letras de todos sem conflito, como faz a biblioteca Yjs. Para nome e coluna de um cartão, seria peso demais.
