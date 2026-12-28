> [!definicao]
>
> Uma **transação** é um grupo de mudanças que o banco trata como **uma só**: ou todas valem, ou nenhuma. Emprestar um livro são duas mudanças: **baixar** o número de exemplares e **registrar** o empréstimo.

> [!analogia] A troca de figurinhas
>
> Dois colecionadores trocam: cada um **estende a mão ao mesmo tempo**. Se um solta e o outro puxa a figurinha de volta, a troca **não aconteceu**, e cada um fica com a sua. Ninguém quer ficar no meio do caminho, sem a figurinha e sem a troca.

```animacao
troca-de-figurinhas-express
```

## O defeito que só aparece com gente

```ts banco.ts
import pg from 'pg'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
```

```ts errado.ts
import { pool } from './banco.ts'

export async function emprestar(livroId: number, leitor: string) {
  const { rows } = await pool.query('SELECT exemplares FROM livros WHERE id = $1', [livroId])
  if (rows[0].exemplares < 1) return false

  // entre a pergunta e a gravação, outro pedido também leu "1"
  await pool.query('UPDATE livros SET exemplares = exemplares - 1 WHERE id = $1', [livroId])
  await pool.query('INSERT INTO emprestimos (livro_id, leitor) VALUES ($1, $2)', [livroId, leitor])
  return true
}
```

Resta **um** exemplar. Ana e Bruno pedem no mesmo instante:

```ts dois-ao-mesmo-tempo.ts
import { pool } from './banco.ts'
import { emprestar } from './errado.ts'

console.log(await Promise.all([emprestar(1, 'Ana'), emprestar(1, 'Bruno')]))
console.log((await pool.query('SELECT exemplares FROM livros')).rows)
await pool.end()
```

```bash
node dois-ao-mesmo-tempo.ts
```

```text Resposta
[ true, true ]
[ { exemplares: -1 } ]
```

Os dois ouviram “sim”, e a estante tem **menos um** livro. Testando sozinho, você nunca veria isso.

## Tudo ou nada

```ts transacao.ts
import type { PoolClient } from 'pg'
import { pool } from './banco.ts'

export async function transacao<T>(trabalho: (cliente: PoolClient) => Promise<T>): Promise<T> {
  const cliente = await pool.connect()
  let quebrada: Error | undefined
  try {
    await cliente.query('BEGIN')
    const resultado = await trabalho(cliente)
    await cliente.query('COMMIT')
    return resultado
  } catch (erro) {
    await cliente.query('ROLLBACK').catch((e: Error) => {
      quebrada = e
    })
    throw erro
  } finally {
    cliente.release(quebrada) // devolve, ou descarta se a conexão morreu
  }
}
```

```ts certo.ts
import { transacao } from './transacao.ts'

export function emprestar(livroId: number, leitor: string) {
  return transacao(async (cliente) => {
    const { rowCount } = await cliente.query(
      'UPDATE livros SET exemplares = exemplares - 1 WHERE id = $1 AND exemplares > 0',
      [livroId],
    )
    if (rowCount === 0) return false

    await cliente.query('INSERT INTO emprestimos (livro_id, leitor) VALUES ($1, $2)', [
      livroId,
      leitor,
    ])
    return true
  })
}
```

O mesmo teste, com a versão nova:

```bash
node dois-certo.ts
```

```text Resposta
[ true, false ]
[ { exemplares: 0 } ]
```

Duas ideias trabalham juntas:

- **A transação** garante que a baixa e o registro andem juntos.
- **A condição dentro do `UPDATE`** (`exemplares > 0`) faz a pergunta e a mudança em **um passo só**. O banco faz o segundo pedido esperar pelo primeiro.

## A armadilha do pool

> [!nao] pool.query dentro da transação
>
> O `BEGIN` foi em uma conexão, e o `pool.query` pega **outra**, que não sabe de transação nenhuma. A mudança escapa do `ROLLBACK`. Lá dentro, use sempre o `cliente`.

> [!nao] Esquecer o release
>
> A conexão não volta para o pool. Depois de dez, o servidor inteiro fica esperando.

Com o [Drizzle](/conceitos/drizzle-no-express), o mesmo cuidado vem pronto: `db.transaction(async (tx) => { … })`. Lá dentro, use `tx`, e não `db`.

## Quando usar

> [!sim] Bom para
>
> Mudanças que só fazem sentido juntas: baixar e registrar, debitar e creditar, criar o pedido e seus itens.

> [!nao] Transação com espera de fora
>
> Chamar um serviço de pagamento no meio segura linhas do banco pelo tempo que **ele** demorar. Faça a chamada antes ou [depois](/conceitos/tarefas-em-segundo-plano-no-express).

> [!atencao] O CHECK é a última barreira
>
> Com `CHECK (exemplares >= 0)` na tabela, a versão errada teria falhado no lugar de emprestar um livro que não existe. Regra que o banco sabe garantir, deixe o banco garantir.
