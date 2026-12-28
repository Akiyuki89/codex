> [!definicao]
>
> Uma **série temporal** é uma lista de medidas com hora. Ela tem dois hábitos: chega aos montes, sempre no fim, e é lida em **janelas**, como “das 7h às 9h”. Este artigo guarda e lê do jeito que combina com esses hábitos.

> [!analogia] A máquina de lavar
>
> Ninguém liga a máquina para lavar uma meia. As roupas vão para o **cesto**, e a máquina roda cheia. O ciclo demora o mesmo tempo com uma peça ou com trinta. E, enquanto ela trabalha, você **não fica parado** na frente: vai cuidar de outra coisa.

```animacao
maquina-de-lavar-fastify
```

## A thread do disco

O SQLite do Node.js é síncrono: enquanto grava, quem chamou fica parado. Na *thread* principal, isso pararia o servidor inteiro. Então ele grava em outra:

```ts src/infra/gravador.worker.ts
import { DatabaseSync } from 'node:sqlite'
import { parentPort, workerData } from 'node:worker_threads'

export type Recado = { novos: [numero: number, id: string, linha: string][]; colunas: Float64Array }

const banco = new DatabaseSync(workerData as string)
banco.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  CREATE TABLE IF NOT EXISTS onibus (numero INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, linha TEXT NOT NULL) STRICT;
  CREATE TABLE IF NOT EXISTS posicoes (
    onibus INTEGER, instante INTEGER, lat INTEGER NOT NULL, lon INTEGER NOT NULL, velocidade INTEGER NOT NULL,
    PRIMARY KEY (onibus, instante)
  ) STRICT, WITHOUT ROWID;
`)
const cadastrar = banco.prepare('INSERT INTO onibus VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET linha = excluded.linha')
const inserir = banco.prepare('INSERT OR IGNORE INTO posicoes VALUES (?, ?, ?, ?, ?)')

parentPort!.on('message', ({ novos, colunas }: Recado) => {
  try {
    banco.exec('BEGIN IMMEDIATE')
    for (const novo of novos) cadastrar.run(...novo)
    for (let i = 0; i < colunas.length; i += 5)
      inserir.run(colunas[i], colunas[i + 1], colunas[i + 2], colunas[i + 3], colunas[i + 4])
    banco.exec('COMMIT')
    parentPort!.postMessage(null)
  } catch (erro) {
    if (banco.isTransaction) banco.exec('ROLLBACK')
    parentPort!.postMessage(String(erro))
  }
})
parentPort!.postMessage(null) // as tabelas existem: já dá para abrir a leitura
```

- **`WITHOUT ROWID` com a chave `(onibus, instante)`** guarda os pontos de um mesmo ônibus lado a lado. Ler a manhã de um veículo é ler um trecho contínuo.
- **`INSERT OR IGNORE`** torna o reenvio seguro. O aparelho que não recebeu a resposta manda de novo, e a posição repetida é ignorada.
- **`synchronous = NORMAL`** não espera o disco a cada `COMMIT`. Uma queda de energia pode levar as últimas levas, sem corromper o arquivo. Combina com a nossa decisão sobre perdas.

## O adaptador

```ts src/infra/historico.ts
import { once } from 'node:events'
import { DatabaseSync } from 'node:sqlite'
import { Worker } from 'node:worker_threads'
import type { Historico } from '../aplicacao/portas.ts'
import type { Posicao } from '../dominio/posicao.ts'
import type { Recado } from './gravador.worker.ts'

const PAGINA = 1_000
const GRAU = 100_000 // cinco casas decimais: cerca de um metro

/** Uma thread só para gravar e uma conexão só para ler. O SQLite em modo WAL deixa as duas trabalharem juntas. */
export async function abrirHistorico(caminho: string) {
  const gravador = new Worker(new URL('./gravador.worker.ts', import.meta.url), { workerData: caminho })
  await once(gravador, 'message')
  // Sem quem grave não há serviço. Melhor cair e ser religado do que aceitar posições e perdê-las.
  gravador.once('error', (erro) => setImmediate(() => { throw erro }))

  const leitura = new DatabaseSync(caminho, { readOnly: true })
  const cadastro = new Map(
    leitura.prepare('SELECT * FROM onibus').all().map((o) => [String(o.id), { numero: Number(o.numero), linha: String(o.linha) }]),
  )
  const aCadastrar = new Map<string, Recado['novos'][number]>()
  const pagina = leitura.prepare(
    'SELECT * FROM posicoes WHERE onibus = ? AND instante > ? AND instante < ? ORDER BY instante LIMIT ?',
  )
  const ultima = leitura.prepare('SELECT * FROM posicoes WHERE onibus = ? ORDER BY instante DESC LIMIT 1')

  const montar = (onibus: string, linha: string, l: Record<string, unknown>): Posicao => ({
    onibus, linha, instante: Number(l.instante), lat: Number(l.lat) / GRAU, lon: Number(l.lon) / GRAU, velocidade: Number(l.velocidade),
  })

  return {
    async gravar(leva) {
      const colunas = new Float64Array(leva.length * 5)
      let i = 0
      for (const p of leva) {
        const numero = cadastro.get(p.onibus)?.numero ?? cadastro.size + 1
        if (cadastro.get(p.onibus)?.linha !== p.linha) {
          cadastro.set(p.onibus, { numero, linha: p.linha })
          aCadastrar.set(p.onibus, [numero, p.onibus, p.linha])
        }
        colunas[i++] = numero
        colunas[i++] = p.instante
        colunas[i++] = Math.round(p.lat * GRAU)
        colunas[i++] = Math.round(p.lon * GRAU)
        colunas[i++] = Math.round(p.velocidade)
      }
      // O segundo argumento entrega o bloco de memória à outra thread, sem copiar.
      gravador.postMessage({ novos: [...aCadastrar.values()], colunas } satisfies Recado, [colunas.buffer])
      const [erro] = await once(gravador, 'message')
      if (erro) throw new Error(erro) // os cadastros continuam na lista e vão na próxima tentativa
      aCadastrar.clear()
    },

    *trajeto(onibus, de, ate) {
      const ficha = cadastro.get(onibus)
      if (!ficha) return
      for (let desde = de - 1; ; ) {
        const linhas = pagina.all(ficha.numero, desde, ate, PAGINA)
        if (linhas.length > 0) yield linhas.map((l) => montar(onibus, ficha.linha, l))
        if (linhas.length < PAGINA) return
        desde = Number(linhas.at(-1)!.instante)
      }
    },

    *ultimas() {
      for (const [onibus, { numero, linha }] of cadastro) {
        const l = ultima.get(numero)
        if (l) yield montar(onibus, linha, l)
      }
    },

    async fechar() {
      leitura.close()
      await gravador.terminate()
    },
  } satisfies Historico & Record<string, unknown>
}
```

Três economias, que aparecem na medição:

1. **Número no lugar de texto.** O código `A-1042` é guardado uma vez, na tabela `onibus`. Cada posição leva só um número pequeno.
2. **Coordenada inteira.** `-23.55051` vira `-2355051`. São cinco casas decimais, cerca de um metro, e ocupa menos do que um número quebrado.
3. **Bloco entregue, e não copiado.** O `Float64Array` muda de dono: some de uma *thread* e aparece na outra.

A leitura usa **outra conexão**, só para ler. No modo WAL, quem lê não espera quem grava.

## Um dia inteiro pela porta estreita

Um ônibus que manda um ponto por segundo gera 86 mil por dia. A rota devolve **uma linha de JSON por ponto**, formato chamado NDJSON:

```ts src/http/consulta.ts
import { Readable } from 'node:stream'
import { setImmediate as proximaVolta } from 'node:timers/promises'
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'
import type { Historico } from '../aplicacao/portas.ts'
import type { Frota } from '../dominio/frota.ts'
import { conferirJanela } from '../dominio/posicao.ts'
import type { AoVivo } from '../infra/ao-vivo.ts'
import { Codigo, Janela, NoMapa } from './schemas.ts'

type Pecas = { frota: Pick<Frota, 'naLinha'>; historico: Pick<Historico, 'trajeto'>; aoVivo: Pick<AoVivo, 'entrar'> }

export const consulta: FastifyPluginAsyncTypebox<Pecas> = async (app, { frota, historico, aoVivo }) => {
  const daLinha = Type.Object({ linha: Codigo })

  app.get('/linhas/:linha/agora', { schema: { params: daLinha, response: { 200: NoMapa } } }, async (request) =>
    frota.naLinha(request.params.linha),
  )

  app.get('/linhas/:linha/ao-vivo', { schema: { params: daLinha } }, async (request, reply) => {
    reply.hijack() // a partir daqui, quem escreve na conexão somos nós
    aoVivo.entrar(request.params.linha, reply.raw)
  })

  app.get('/onibus/:id/trajeto', { schema: { params: Type.Object({ id: Codigo }), querystring: Janela } }, async (request, reply) => {
    const { de, ate } = request.query
    conferirJanela(de, ate)
    async function* linhas() {
      for (const pagina of historico.trajeto(request.params.id, de, ate)) {
        yield pagina.map(({ onibus: _, linha: __, ...leitura }) => JSON.stringify(leitura) + '\n').join('')
        await proximaVolta() // deixa os outros pedidos passarem entre uma página e outra
      }
    }
    // O stream só pede a próxima página quando a anterior já saiu pela rede.
    return reply.type('application/x-ndjson').send(Readable.from(linhas()))
  })
}
```

O `Readable.from` transforma o gerador num *stream*. Quando a rede do cliente enche, o *stream* para de pedir páginas, e o banco descansa. É a contrapressão de novo, agora na saída.

E a linha `await proximaVolta()`? Sem ela, a nossa primeira medição mostrou o servidor **parado por 90 a 120 ms** a cada consulta de um dia. As páginas saíam uma atrás da outra, sem dar vez a ninguém. Com a pausa, a maior parada caiu para cerca de 5 ms.

```bash
curl "http://localhost:3000/onibus/A-1042/trajeto?de=1798428240000&ate=1798428300000"
```

```json
{"instante":1798428241138,"lat":-23.5505,"lon":-46.6333,"velocidade":32}
```

> [!nao] Paginar com OFFSET
>
> `LIMIT 1000 OFFSET 50000` lê e joga fora cinquenta mil linhas para chegar às suas. Aqui cada página começa **depois do último instante visto**, e a página 50 custa o mesmo que a primeira.

> [!atencao] A história não pode crescer para sempre
>
> Com 500 posições por segundo, são 43 milhões por dia, cerca de 1,2 GB pela nossa medida. Defina quantos dias guardar. Um arquivo de banco por dia facilita: apagar o dia velho é apagar um arquivo.
