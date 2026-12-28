> [!definicao]
>
> Uma **condição de corrida** acontece quando dois pedidos leem “livre” antes de qualquer um gravar. A cura é tornar **ler, conferir e gravar** um passo só.

> [!analogia] O elevador do prédio
>
> Subir uma pessoa por viagem funciona, mas cada viagem gasta o mesmo tempo com uma pessoa ou com dez. O ascensorista esperto fecha a porta quando **todos que já estavam no saguão** entraram. O COMMIT é a viagem. Os pedidos são os passageiros.

```animacao
elevador-do-commit-node
```

## O banco

```ts src/infra/banco.ts
import { DatabaseSync } from 'node:sqlite'

export function abrirBanco(caminho: string, fileiras = 50, porFileira = 100) {
  const banco = new DatabaseSync(caminho)
  banco.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    CREATE TABLE IF NOT EXISTS assentos (
      id TEXT PRIMARY KEY,
      situacao TEXT NOT NULL DEFAULT 'livre' CHECK (situacao IN ('livre', 'reservado', 'vendido')),
      cliente TEXT,
      desde INTEGER,
      expira_em INTEGER
    ) STRICT, WITHOUT ROWID;
  `)
  const { total } = banco.prepare('SELECT count(*) AS total FROM assentos').get() as { total: number }
  if (total === 0) {
    const inserir = banco.prepare('INSERT INTO assentos (id) VALUES (?)')
    banco.exec('BEGIN')
    for (let f = 1; f <= fileiras; f++) for (let n = 1; n <= porFileira; n++) inserir.run(`F${f}-${n}`)
    banco.exec('COMMIT')
  }
  return banco
}
export type Banco = ReturnType<typeof abrirBanco>
```

- `WAL` grava primeiro num diário, o que evita reescrever o arquivo principal a cada mudança.
- `synchronous = FULL` faz cada COMMIT esperar o disco. Se a luz cair, a reserva confirmada continua lá.
- `CHECK` e `STRICT` são a última barreira: mesmo um erro no programa não grava um estado que não existe.

## O jeito direto

```ts src/infra/assentos-sqlite.ts
import type { Assentos } from '../aplicacao/portas.ts'
import { RegraQuebrada, type Assento } from '../dominio/assento.ts'
import type { Banco } from './banco.ts'

type Linha = { id: string; situacao: Assento['situacao']; cliente: string | null; desde: number | null; expira_em: number | null }

const paraAssento = (l: Linha): Assento =>
  l.situacao === 'livre'
    ? { id: l.id, situacao: 'livre' }
    : l.situacao === 'vendido'
      ? { id: l.id, situacao: 'vendido', cliente: l.cliente! }
      : { id: l.id, situacao: 'reservado', cliente: l.cliente!, desde: l.desde!, expiraEm: l.expira_em! }

export function assentosNoSqlite(banco: Banco) {
  const ler = banco.prepare('SELECT * FROM assentos WHERE id = ?')
  const lerTodos = banco.prepare('SELECT * FROM assentos')
  const gravar = banco.prepare('UPDATE assentos SET situacao = ?, cliente = ?, desde = ?, expira_em = ? WHERE id = ?')

  function mudarAgora(id: string, mudanca: (atual: Assento) => Assento): Assento {
    const linha = ler.get(id) as Linha | undefined
    if (!linha) throw new RegraQuebrada('inexistente', `Não existe o assento ${id}`)
    const novo = mudanca(paraAssento(linha))
    gravar.run(
      novo.situacao,
      novo.situacao === 'livre' ? null : novo.cliente,
      novo.situacao === 'reservado' ? novo.desde : null,
      novo.situacao === 'reservado' ? novo.expiraEm : null,
      id,
    )
    return novo
  }

  return {
    mudarAgora,
    mudar: async (id, mudanca) => mudarAgora(id, mudanca),
    todos: () => (lerTodos.all() as Linha[]).map(paraAssento),
  } satisfies Assentos & { mudarAgora: typeof mudarAgora }
}
```

O `node:sqlite` é **síncrono**. Entre `ler.get` e `gravar.run` não existe `await`, então o Node.js não atende mais ninguém no meio. Num só processo, isso já elimina a corrida.

O problema que sobra é outro: cada reserva faz o próprio COMMIT, e cada COMMIT espera o disco.

## O jeito em lote

Esta peça **embrulha** a anterior e atende a mesma porta `Assentos`. O resto do sistema não percebe a troca.

```ts src/infra/assentos-em-lote.ts
import type { Assentos } from '../aplicacao/portas.ts'
import type { Assento } from '../dominio/assento.ts'
import type { assentosNoSqlite } from './assentos-sqlite.ts'
import type { Banco } from './banco.ts'

type Pedido = {
  id: string
  mudanca: (atual: Assento) => Assento
  resolve: (a: Assento) => void
  reject: (erro: unknown) => void
}

/** Junta os pedidos que chegaram juntos e grava todos com um só COMMIT. */
export function assentosEmLote(banco: Banco, dentro: ReturnType<typeof assentosNoSqlite>): Assentos {
  let fila: Pedido[] = []

  function gravarLote() {
    const lote = fila
    fila = []
    const respostas: (() => void)[] = []
    try {
      banco.exec('BEGIN IMMEDIATE')
      for (const { id, mudanca, resolve, reject } of lote) {
        try {
          const assento = dentro.mudarAgora(id, mudanca)
          respostas.push(() => resolve(assento))
        } catch (erro) {
          respostas.push(() => reject(erro))
        }
      }
      banco.exec('COMMIT')
    } catch (erro) {
      if (banco.isTransaction) banco.exec('ROLLBACK')
      for (const { reject } of lote) reject(erro)
      return
    }
    // Só responde depois do COMMIT: ninguém recebe "reservado" sem estar gravado.
    for (const responder of respostas) responder()
  }

  return {
    todos: dentro.todos,
    mudar(id, mudanca) {
      return new Promise((resolve, reject) => {
        if (fila.push({ id, mudanca, resolve, reject }) === 1) setImmediate(gravarLote)
      })
    },
  }
}
```

Acompanhe a ideia:

**Uma volta do event loop**

```fluxo
Chegam 40 pedidos quase juntos
O primeiro da fila agenda a gravação com setImmediate
Os outros 39 só entram na fila
Um BEGIN, 40 mudanças, um COMMIT
Cada pessoa recebe a sua resposta
```

Se um pedido quebra uma regra, só ele recebe o erro, pois a regra roda **antes** de gravar. Se o COMMIT falha, todos recebem erro e nada fica pela metade.

> [!nao] Responder antes de gravar
>
> Chamar `resolve` dentro do laço parece igual e é perigoso. Se o COMMIT falhasse depois, a pessoa teria na tela uma reserva que o banco nunca viu.

## E com vários processos?

Este desenho aceita **um** processo gravando. Com vários, a memória deixa de ser compartilhada, e quem protege o assento passa a ser o banco: `BEGIN IMMEDIATE` já impede que dois processos leiam e gravem ao mesmo tempo, e a opção `timeout` do `DatabaseSync` faz um esperar o outro em vez de falhar na hora. O mapa e os avisos, porém, precisariam de um canal comum, como o [Redis](/tecnologias/redis).

> [!atencao] Por que não usar uma trava na memória
>
> Uma trava só protege quem passa por ela. O banco protege contra todos, inclusive contra o script que alguém vai rodar à mão daqui a um ano.
