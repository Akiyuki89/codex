> [!definicao]
>
> Uma **fila justa** divide a capacidade entre os clientes. A versão gratuita do BullMQ não tem isso pronto, mas tem **prioridade**: um número em que o menor passa na frente. Com o número certo, a justiça aparece sozinha.

> [!analogia] Os pratinhos da festa
>
> A mãe não serve um filho até ele se fartar para depois chamar o outro. Primeiro, **um pratinho para cada criança**. Depois, a segunda rodada. Quem quer dez pratos come os dez, e quem quer um não espera por eles.

```animacao
pratinhos-da-festa-bullmq
```

## A ideia da senha

A rede de farmácias manda 200 notas, com senhas de 1 a 200. Logo depois, a padaria manda 5, com senhas de **1 a 5**.

```text
senha 1: farmácias, padaria
senha 2: farmácias, padaria
senha 3: farmácias, padaria
…
senha 6: farmácias        ← a padaria já terminou
senha 7: farmácias
```

O BullMQ atende as senhas em ordem. Ninguém precisou contar clientes, sortear ou criar uma fila para cada empresa.

## As regras da nota

```ts src/dominio/nota.ts
export type Situacao = 'recebida' | 'assinada' | 'autorizada' | 'recusada' | 'entregue'
export type Rascunho = { cliente: string; email: string; centavos: number }
export type Nota = Rascunho & {
  id: string // empresa e número: "padaria-17"
  lote: string
  empresa: string
  numero: number
  imposto: number
  situacao: Situacao
  assinatura: string | null
  protocolo: string | null
  motivo: string | null
}
export type Plano = keyof typeof PESOS

const FRASES = {
  lote: 'O lote precisa ter de 1 a 1000 notas',
  nota: 'A nota precisa de cliente com 14 números, e-mail e valor em centavos',
  empresa: 'Empresa desconhecida',
  inexistente: 'Isso não existe',
}
export class RegraQuebrada extends Error {
  readonly motivo: keyof typeof FRASES
  constructor(motivo: keyof typeof FRASES, detalhe = '') {
    super(FRASES[motivo] + (detalhe && `: ${detalhe}`))
    this.motivo = motivo
  }
}

export function conferir(rascunhos: Rascunho[]) {
  if (!Array.isArray(rascunhos) || rascunhos.length < 1 || rascunhos.length > 1_000) throw new RegraQuebrada('lote')
  rascunhos.forEach(({ cliente, email, centavos }, i) => {
    const vale = /^\d{14}$/.test(cliente) && /^\S+@\S+$/.test(email) && Number.isSafeInteger(centavos) && centavos > 0
    if (!vale) throw new RegraQuebrada('nota', `linha ${i + 1}`)
  })
}

/** Alíquota inventada, de 5%. A de verdade depende da cidade e do serviço. */
export const imposto = (centavos: number) => Math.round(centavos * 0.05)

/** O texto que recebe a assinatura. Mudou uma letra, a assinatura não confere. */
export const textoDaNota = (n: Nota) => [n.empresa, n.numero, n.cliente, n.centavos, n.imposto].join('|')

const PESOS = { comum: 1, prata: 2, ouro: 4 }

/**
 * A senha de cada nota é a posição dela na fila da própria empresa.
 * A 1ª nota da padaria (senha 1) passa na frente da 200ª da rede de farmácias (senha 200).
 */
export const senha = (posicao: number, plano: Plano) => Math.ceil(posicao / PESOS[plano])
```

A `senha` cabe em uma linha. No plano ouro, a posição é dividida por quatro: as quatro primeiras notas ficam com senha 1, as quatro seguintes com senha 2. A empresa anda quatro vezes mais rápido que uma comum, e **a comum continua andando**.

O `conferir` barra o lote inteiro se uma linha estiver errada, e diz qual. Descobrir isso no balcão é muito mais barato do que na Secretaria.

```ts testes/nota.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { conferir, imposto, senha } from '../src/dominio/nota.ts'
import { rascunhos } from './base.ts'

test('a senha é a posição na fila da própria empresa, e o plano a encurta', () => {
  assert.deepEqual([1, 2, 200].map((p) => senha(p, 'comum')), [1, 2, 200])
  assert.deepEqual([1, 4, 5, 200].map((p) => senha(p, 'ouro')), [1, 1, 2, 50])
})

test('nota sem CNPJ completo barra o lote e diz a linha', () => {
  const lote = rascunhos(3)
  lote[1].cliente = '123'
  assert.throws(() => conferir(lote), /linha 2/)
  assert.equal(imposto(1_010), 51) // 50,5 vira 51
})
```

## Numerar sem buraco

Notas da mesma empresa seguem uma sequência: 1, 2, 3. Dois lotes chegando juntos poderiam receber o mesmo número.

```ts src/infra/arquivo-no-sqlite.ts
import { DatabaseSync } from 'node:sqlite'
import type { Arquivo, NaFila } from '../aplicacao/portas.ts'
import type { Nota, Plano } from '../dominio/nota.ts'

export function arquivoNoSqlite(caminho: string, empresas: Record<string, Plano>): Arquivo & { fecharArquivo(): void } {
  const db = new DatabaseSync(caminho, { timeout: 5_000 }) // espera a vez se outro programa estiver gravando
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS lotes (
      id TEXT PRIMARY KEY, empresa TEXT NOT NULL, fechado INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE TABLE IF NOT EXISTS notas (
      id TEXT PRIMARY KEY, lote TEXT NOT NULL REFERENCES lotes, empresa TEXT NOT NULL, numero INTEGER NOT NULL,
      cliente TEXT NOT NULL, email TEXT NOT NULL, centavos INTEGER NOT NULL, imposto INTEGER NOT NULL,
      senha INTEGER NOT NULL, situacao TEXT NOT NULL DEFAULT 'recebida', assinatura TEXT, protocolo TEXT, motivo TEXT,
      UNIQUE (empresa, numero)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS notas_do_lote ON notas (lote, numero);
    CREATE INDEX IF NOT EXISTS notas_pendentes ON notas (empresa) WHERE situacao IN ('recebida', 'assinada');
    CREATE INDEX IF NOT EXISTS lotes_abertos ON lotes (id) WHERE fechado = 0;
  `)
  const novoLote = db.prepare('INSERT INTO lotes (id, empresa) VALUES (?, ?) ON CONFLICT DO NOTHING')
  const ultimo = db.prepare('SELECT coalesce(max(numero), 0) AS n FROM notas WHERE empresa = ?')
  const pendentes = db.prepare(`SELECT count(*) AS n FROM notas WHERE empresa = ? AND situacao IN ('recebida', 'assinada')`)
  const novaNota = db.prepare('INSERT INTO notas (id, lote, empresa, numero, cliente, email, centavos, imposto, senha) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
  const umaNota = db.prepare('SELECT * FROM notas WHERE id = ?')
  const mudanca = db.prepare(`UPDATE notas SET situacao = ?, assinatura = coalesce(?, assinatura), protocolo = coalesce(?, protocolo),
    motivo = coalesce(?, motivo) WHERE id = ? AND situacao = ?`)
  const abertos = db.prepare('SELECT id FROM lotes WHERE fechado = 0')
  const senhas = db.prepare('SELECT id, senha FROM notas WHERE lote = ? ORDER BY numero')
  const fechado = db.prepare('UPDATE lotes SET fechado = 1 WHERE id = ?')
  const contas = db.prepare(`SELECT l.empresa, l.fechado, count(*) AS total, sum(n.situacao = 'entregue') AS entregues
    FROM lotes l JOIN notas n ON n.lote = l.id WHERE l.id = ? GROUP BY l.id`)
  const recusas = db.prepare(`SELECT numero, motivo FROM notas WHERE lote = ? AND situacao = 'recusada' ORDER BY numero`)

  return {
    plano: (empresa) => empresas[empresa],

    receber(lote, empresa, notas, senha) {
      db.exec('BEGIN IMMEDIATE') // um por vez: dois lotes nunca recebem o mesmo número
      try {
        if (novoLote.run(lote, empresa).changes === 1) {
          const base = ultimo.get(empresa)!.n as number
          const naFrente = pendentes.get(empresa)!.n as number
          notas.forEach((n, i) => {
            const numero = base + i + 1
            novaNota.run(`${empresa}-${numero}`, lote, empresa, numero, n.cliente, n.email, n.centavos, n.imposto, senha(naFrente + i + 1))
          })
        }
        db.exec('COMMIT')
      } catch (erro) {
        db.exec('ROLLBACK')
        throw erro
      }
    },

    nota: (id) => umaNota.get(id) as Nota | undefined,
    mudar: (id, de, para, dados = {}) =>
      mudanca.run(para, dados.assinatura ?? null, dados.protocolo ?? null, dados.motivo ?? null, id, de).changes === 1,
    abertos: () => abertos.all().map(({ id }) => id as string),
    senhas: (lote) => senhas.all(lote) as NaFila[],
    fechar: (lote) => void fechado.run(lote),

    resumo(lote) {
      const linha = contas.get(lote) as { empresa: string; fechado: number; total: number; entregues: number } | undefined
      return linha && { ...linha, lote, fechado: linha.fechado === 1, recusadas: recusas.all(lote) as { numero: number; motivo: string }[] }
    },
    fecharArquivo: () => db.close(),
  }
}
```

- **`BEGIN IMMEDIATE`** pede a caneta antes de ler. Enquanto um lote é numerado, o outro espera.
- **`UNIQUE (empresa, numero)`** é o cinto de segurança: mesmo com um erro no programa, o banco recusa o número repetido.
- **`ON CONFLICT DO NOTHING`** reconhece o lote repetido. Se nada foi inserido, as notas também não são.
- **`naFrente`** conta as notas da empresa que ainda não passaram pela Secretaria. A senha de quem chega continua dali.
- **`WAL`** permite que uns leiam enquanto outro grava, e o `timeout` faz um segundo programa esperar em vez de falhar.
- **Os índices com `WHERE`** guardam só o que está em andamento. Um milhão de notas entregues não pesa neles.

## A prova

O teste completo aparece no [próximo artigo](/conceitos/notas-fiscais-com-bullmq-limite). Ele manda 200 notas da rede, depois 5 da padaria, e conta quantas a Secretaria autorizou até a padaria terminar. O resultado precisa ficar bem abaixo das 200.

> [!nao] Prioridade alta para quem reclama
>
> Dar prioridade 1 ao cliente importante funciona no primeiro mês. No terceiro, todos são importantes, e a fila voltou a ser uma fila comum. Prioridade precisa de uma **regra**, e não de uma lista de amigos.

> [!atencao] Quem chega sempre primeiro
>
> A senha é justa entre empresas, e não por tempo. Se chegarem empresas novas sem parar, a nota 5.000 da rede espera mais do que deveria. Se isso acontecer com você, acompanhe a espera da tarefa mais antiga e aumente a prioridade dela com `changePriority`.
