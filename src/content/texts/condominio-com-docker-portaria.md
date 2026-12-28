> [!definicao]
>
> Um programa **bom de contêiner** lê a configuração de fora, escreve registros na saída, diz quando está pronto e sai com educação quando pedem. Nada disso é do Docker: é do programa.

> [!analogia] O ator de teatro itinerante
>
> Cada cidade tem um palco diferente. O bom ator pergunta onde fica a luz, avisa quando está **pronto para entrar** e, quando o diretor faz sinal, **termina a fala** antes de sair de cena. O mau ator decorou a posição da luz da cidade passada.

```animacao
ator-itinerante-docker
```

## A regra

```ts portaria/src/encomenda.ts
// A regra da portaria. Não sabe que existem banco, internet ou contêiner.
export type Encomenda = { id: string; apto: string; descricao: string; codigo: string; retirada: boolean }
export type Nova = Pick<Encomenda, 'apto' | 'descricao' | 'codigo'>

export class Recusa extends Error {
  motivo: 'invalida' | 'inexistente' | 'codigo' | 'retirada'
  constructor(motivo: Recusa['motivo']) {
    super(motivo)
    this.motivo = motivo
  }
}

export function receber(pedido: { apto?: unknown; descricao?: unknown }, sorteio: () => number): Nova {
  const { apto, descricao } = pedido
  if (typeof apto !== 'string' || !/^\d{1,4}[A-Z]?$/.test(apto)) throw new Recusa('invalida')
  if (typeof descricao !== 'string' || !descricao.trim() || descricao.length > 200) throw new Recusa('invalida')
  return { apto, descricao: descricao.trim(), codigo: String(sorteio()).padStart(6, '0') }
}

export function conferir(encomenda: Encomenda | undefined, codigo: unknown): void {
  if (!encomenda) throw new Recusa('inexistente')
  if (encomenda.codigo !== codigo) throw new Recusa('codigo')
  if (encomenda.retirada) throw new Recusa('retirada')
}

/** O que a regra precisa que alguém guarde. */
export interface Prateleira {
  guardar(nova: Nova): Promise<string>
  buscar(id: string): Promise<Encomenda | undefined>
  /** Devolve false se outra pessoa retirou antes. */
  retirar(id: string): Promise<boolean>
  pronta(): Promise<void>
}
```

O sorteio chega como parâmetro. No teste, ele é um número fixo. E a porta `Prateleira` tem um detalhe em `retirar`: ela devolve `false` se outra pessoa chegou antes. Quem conferiu há um instante pode já estar atrasado.

```ts portaria/testes/encomenda.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { conferir, receber } from '../src/encomenda.ts'

const guardada = { id: '1', apto: '12B', descricao: 'caixa', codigo: '004211', retirada: false }

test('o código sorteado sempre tem seis dígitos', () => {
  assert.equal(receber({ apto: '12B', descricao: ' caixa ' }, () => 42).codigo, '000042')
})
test('apartamento inventado e descrição vazia são recusados', () => {
  assert.throws(() => receber({ apto: 'cobertura; DROP', descricao: 'x' }, () => 1), /invalida/)
  assert.throws(() => receber({ apto: '12', descricao: '  ' }, () => 1), /invalida/)
})
test('só leva quem sabe o código, e uma vez só', () => {
  conferir(guardada, '004211')
  assert.throws(() => conferir(guardada, '4211'), /codigo/)
  assert.throws(() => conferir({ ...guardada, retirada: true }, '004211'), /retirada/)
  assert.throws(() => conferir(undefined, '004211'), /inexistente/)
})
```

São estes testes que rodam **dentro** da construção da imagem.

## O banco

```ts portaria/src/prateleira-postgres.ts
import { readFileSync } from 'node:fs'
import pg from 'pg'
import type { Prateleira } from './encomenda.ts'

export function prateleiraNoPostgres(): Prateleira & { fechar(): Promise<void> } {
  const endereco = new URL(process.env.BANCO_URL!)
  endereco.password = readFileSync(process.env.BANCO_SENHA_ARQUIVO!, 'utf8').trim()
  const banco = new pg.Pool({
    connectionString: endereco.href,
    max: 10,
    connectionTimeoutMillis: 2000,
    query_timeout: 5000,
  })
  // Uma conexão ociosa que cai avisa por aqui. Sem este ouvinte, o Node.js encerraria o programa.
  banco.on('error', () => {})
  return {
    async guardar({ apto, descricao, codigo }) {
      const r = await banco.query(
        'INSERT INTO encomendas (apto, descricao, codigo) VALUES ($1, $2, $3) RETURNING id', [apto, descricao, codigo])
      return r.rows[0].id
    },
    async buscar(id) {
      const r = await banco.query(
        'SELECT id, apto, descricao, codigo, retirada_em IS NOT NULL AS retirada FROM encomendas WHERE id = $1', [id])
      return r.rows[0]
    },
    async retirar(id) {
      const r = await banco.query(
        'UPDATE encomendas SET retirada_em = now() WHERE id = $1 AND retirada_em IS NULL', [id])
      return r.rowCount === 1
    },
    async pronta() { await banco.query('SELECT 1') },
    fechar: () => banco.end(),
  }
}
```

A senha vem do arquivo do segredo. Montar o endereço com `URL` tem um motivo: na nossa primeira versão, passamos `connectionString` e `password` lado a lado, e o pacote `pg` **ignorou a senha**, porque o endereço vence os outros campos. A checagem de saúde acusou em segundos.

`UPDATE … WHERE retirada_em IS NULL` é a trava contra duas retiradas. Se dois porteiros clicarem juntos, o banco atende um por vez, e o segundo encontra zero linhas.

## O servidor

```ts portaria/src/servidor.ts
import { randomInt } from 'node:crypto'
import { createServer, type IncomingMessage } from 'node:http'
import { conferir, receber, Recusa, type Prateleira } from './encomenda.ts'

const STATUS = { invalida: 422, inexistente: 404, codigo: 403, retirada: 409 } as const

async function lerJson(pedido: IncomingMessage) {
  let texto = ''
  for await (const parte of pedido) texto += parte
  try { return JSON.parse(texto) } catch { throw new Recusa('invalida') }
}

export function criarServidor(prateleira: Prateleira, versao: string) {
  return createServer(async (pedido, resposta) => {
    const responder = (status: number, corpo: object) =>
      resposta.writeHead(status, { 'content-type': 'application/json', 'x-versao': versao }).end(JSON.stringify(corpo))
    try {
      const rota = `${pedido.method} ${pedido.url}`
      const retirada = /^POST \/encomendas\/(\d{1,18})\/retirada$/.exec(rota)
      if (rota === 'GET /pronto') {
        await prateleira.pronta()
        responder(200, { versao })
      } else if (rota === 'POST /encomendas') {
        const nova = receber(await lerJson(pedido), () => randomInt(1_000_000))
        responder(201, { id: await prateleira.guardar(nova) })
      } else if (retirada) {
        const { codigo } = await lerJson(pedido)
        conferir(await prateleira.buscar(retirada[1]), codigo)
        if (!(await prateleira.retirar(retirada[1]))) throw new Recusa('retirada')
        responder(200, { ok: true })
      } else responder(404, { erro: 'rota' })
    } catch (erro) {
      if (erro instanceof Recusa) return responder(STATUS[erro.motivo], { erro: erro.motivo })
      console.error(JSON.stringify({ nivel: 'erro', mensagem: String(erro) }))
      responder(503, { erro: 'tente de novo em instantes' })
    }
  })
}
```

O morador nunca vê a mensagem interna do erro. Ela vai para o registro, em JSON, uma linha por evento, e o `docker logs` entrega a quem precisar.

## Ligar, perguntar, desligar

```ts portaria/src/main.ts
import { prateleiraNoPostgres } from './prateleira-postgres.ts'
import { criarServidor } from './servidor.ts'

const prateleira = prateleiraNoPostgres()
const servidor = criarServidor(prateleira, process.env.VERSAO ?? 'local')
servidor.listen(3000, () => console.log(JSON.stringify({ nivel: 'info', mensagem: 'portaria aberta' })))

process.once('SIGTERM', () => {
  servidor.close(async () => { await prateleira.fechar(); process.exit(0) })
  servidor.closeIdleConnections()
})
```

```ts portaria/src/pronto.ts
// O HEALTHCHECK chama este arquivo. Sair com 0 quer dizer "pode mandar gente".
const r = await fetch('http://127.0.0.1:3000/pronto', { signal: AbortSignal.timeout(2500) }).catch(() => undefined)
process.exit(r?.ok ? 0 : 1)
```

```json portaria/package.json
{
  "name": "portaria",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" },
  "dependencies": { "pg": "8.23.1" }
}
```

| Pergunta | Quem responde | Quem usa |
| --- | --- | --- |
| O processo existe? | O próprio Docker | `restart` |
| Posso mandar gente? | `/pronto`, que consulta o banco | O proxy na partida e o `atualizar.sh` |

A forma `["node", "src/main.ts"]`, com colchetes, faz o Node.js ser o processo 1 e receber o `SIGTERM` direto. Com `CMD npm start`, o sinal pararia no meio do caminho e o Docker mataria o programa depois da espera. O nosso `docker compose stop` da portaria e do avisador juntos levou **meio segundo**, com saída 0 nos dois.

> [!nao] Escutar em 127.0.0.1 dentro do contêiner
>
> É o erro clássico: o programa funciona, e ninguém de fora o alcança. Cada contêiner tem o **próprio** `localhost`. O servidor precisa escutar em todas as interfaces, que é o padrão de `listen(3000)`.

> [!atencao] Unhealthy não reinicia ninguém
>
> No Compose, um contêiner doente fica marcado como `unhealthy` e continua lá. A política `restart` só age quando o processo **sai**. Aqui isso é bom: se o banco cair, reiniciar a portaria não ajudaria. Ela responde 503 e volta sozinha com ele.
