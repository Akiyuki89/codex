> [!definicao]
>
> O **`pg`** é a biblioteca que liga o Node ao [PostgreSQL](/tecnologias/postgresql). O **`Pool`** é um conjunto de conexões que ficam **abertas**: cada consulta pega uma emprestada e devolve.

> [!analogia] Os carrinhos do supermercado
>
> O mercado não fabrica um carrinho a cada cliente. Há **vinte** na porta: você pega um, usa e devolve. Se todos estão em uso, você **espera um pouco**. E quem leva o carrinho para casa atrapalha todo mundo. A conexão é o carrinho.

```animacao
carrinhos-do-supermercado-express
```

## Um pool só

```bash
npm install pg
npm install --save-dev @types/pg
```

```ts banco.ts
import pg from 'pg'

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10, // no máximo dez conexões deste programa
  connectionTimeoutMillis: 5_000, // desiste se nenhuma vagar
})

pool.on('error', (erro) => {
  console.error('conexão parada caiu', erro.message)
})
```

O `pool.on('error')` cuida de uma conexão que cai **enquanto ninguém a usa**. Sem ele, esse aviso derruba o programa.

## Consultar

```ts livros.repositorio.ts
import { pool } from './banco.ts'

export interface Livro {
  id: number
  titulo: string
  isbn: string | null
}

export async function criarLivro(titulo: string, isbn: string | null): Promise<Livro> {
  const { rows } = await pool.query<Livro>(
    'INSERT INTO livros (titulo, isbn) VALUES ($1, $2) RETURNING *',
    [titulo, isbn],
  )
  return rows[0]!
}

export async function buscarLivro(id: number): Promise<Livro | null> {
  const { rows } = await pool.query<Livro>('SELECT * FROM livros WHERE id = $1', [id])
  return rows[0] ?? null
}
```

O `pool.query` pega uma conexão, consulta e **devolve sozinho**. O `<Livro>` é uma **promessa sua** ao TypeScript: ele não confere se a tabela é assim mesmo.

## Traduzir o erro do banco

O livro tem `isbn` único. Em vez de perguntar antes “já existe?”, **tente gravar** e trate a recusa. Entre a pergunta e a gravação, outra pessoa poderia passar na frente.

```ts app.ts
import express from 'express'
import pg from 'pg'
import { buscarLivro, criarLivro } from './livros.repositorio.ts'

const app = express()
app.use(express.json())

app.post('/livros', async (req, res) => {
  const { titulo, isbn = null } = req.body // valide antes
  try {
    res.status(201).json(await criarLivro(titulo, isbn))
  } catch (erro) {
    const repetido = erro instanceof pg.DatabaseError && erro.code === '23505'
    if (!repetido) throw erro
    res.status(409).json({ erro: 'Já existe um livro com esse ISBN' })
  }
})

app.get('/livros/:id', async (req, res) => {
  const livro = await buscarLivro(Number(req.params.id))
  if (!livro) {
    res.status(404).json({ erro: 'Livro não encontrado' })
    return
  }
  res.json(livro)
})

app.listen(3000)
```

O mesmo pedido, duas vezes:

```bash
curl http://localhost:3000/livros -H 'Content-Type: application/json' \
  -d '{"titulo":"Vidas Secas","isbn":"9788500000001"}'
curl http://localhost:3000/livros -H 'Content-Type: application/json' \
  -d '{"titulo":"Vidas Secas","isbn":"9788500000001"}'
```

```json Resposta
{"id":1,"titulo":"Vidas Secas","isbn":"9788500000001"}
{"erro":"Já existe um livro com esse ISBN"}
```

Códigos que valem a tradução:

| Código | Quer dizer | Responda |
| --- | --- | --- |
| `23505` | Valor único repetido | 409 |
| `23503` | Aponta para algo que não existe | 409 ou 400 |
| `23514` | Uma regra `CHECK` falhou | 409 ou 400 |

## Números que chegam como texto

```ts contar.ts
import { pool } from './banco.ts'

const { rows } = await pool.query('SELECT count(*) AS total, count(*)::int AS inteiro FROM livros')
console.log(rows[0])
await pool.end()
```

```text Resposta
{ total: '1', inteiro: 1 }
```

O `count` é um `bigint`, que pode passar do maior inteiro seguro do JavaScript. Por isso o `pg` entrega texto. Se você sabe que cabe, converta no SQL com `::int`. Com dinheiro (`numeric`) é igual: não transforme em número sem pensar.

## Quantas conexões?

Menos do que parece. O total é **`max` vezes o número de cópias** do seu programa, e precisa caber no limite do banco (100 por padrão). Veja [como escolher o tamanho](/conceitos/tamanho-do-pool).

> [!nao] new Client a cada pedido
>
> Abrir conexão custa caro, e esquecer de fechar esgota o banco em minutos.

> [!atencao] LIKE do SQLite, ILIKE do PostgreSQL
>
> Os exemplos em SQLite passam para cá com poucas trocas: `?` vira `$1`, `INTEGER PRIMARY KEY` vira `GENERATED ALWAYS AS IDENTITY`, e a busca que ignora maiúsculas é `ILIKE`.
