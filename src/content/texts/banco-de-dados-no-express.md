> [!definicao]
>
> Um **banco de dados** guarda as informações **fora do programa**. O servidor pode reiniciar, e elas continuam lá. O Express não participa disso: a sua rota chama uma biblioteca, e a biblioteca conversa com o banco.

> [!analogia] O caderno e a memória
>
> Quem anota os fiados **de cabeça** perde tudo no dia em que falta ao trabalho. O **caderno** fica no balcão, e qualquer funcionário consulta. A lista em uma variável é a memória do vendedor. O banco é o caderno.

```animacao
caderno-de-fiado-express
```

## Qual usar

| Banco | Bom para |
| --- | --- |
| **SQLite** | Aprender, protótipos, ferramentas e sites em um servidor só |
| [**PostgreSQL**](/tecnologias/postgresql) | O padrão para sistemas de verdade |
| [**MongoDB**](/tecnologias/mongodb) | Documentos de formato variado |
| [**Redis**](/tecnologias/redis) | Dados de vida curta, como cache e sessão |

Começamos pelo SQLite porque ele **já vem no Node** e é um arquivo só. O SQL quase não muda no [PostgreSQL](/conceitos/postgresql-no-express).

## Abrir e criar a tabela

```ts banco.ts
import { DatabaseSync } from 'node:sqlite'

export function abrirBanco(arquivo: string) {
  const banco = new DatabaseSync(arquivo)
  banco.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS livros (
      id INTEGER PRIMARY KEY,
      titulo TEXT NOT NULL,
      ano INTEGER,
      exemplares INTEGER NOT NULL DEFAULT 1 CHECK (exemplares >= 0)
    ) STRICT;
  `)
  return banco
}
```

- **`STRICT`** faz o SQLite respeitar os tipos das colunas. Sem isso, ele aceita um texto em `ano`.
- **`CHECK`** é uma regra que o próprio banco garante.
- **`WAL`** deixa ler e gravar ao mesmo tempo.

## O repositório

```ts livros.repositorio.ts
import type { DatabaseSync } from 'node:sqlite'

export interface Livro {
  id: number
  titulo: string
  ano: number | null
  exemplares: number
}

export function repositorioDeLivros(banco: DatabaseSync) {
  const listar = banco.prepare('SELECT * FROM livros WHERE titulo LIKE ? ORDER BY titulo')
  const buscar = banco.prepare('SELECT * FROM livros WHERE id = ?')
  const inserir = banco.prepare(
    'INSERT INTO livros (titulo, ano, exemplares) VALUES (?, ?, ?) RETURNING *',
  )

  return {
    listar: (parte = '') => listar.all(`%${parte}%`) as unknown as Livro[],
    buscar: (id: number) => buscar.get(id) as Livro | undefined,
    criar: (livro: Omit<Livro, 'id'>) =>
      inserir.get(livro.titulo, livro.ano, livro.exemplares) as unknown as Livro,
  }
}
```

O **`prepare`** deixa a consulta pronta. O **`all`** traz todas as linhas, o **`get`** traz a primeira, e o **`run`** só executa. O `RETURNING *` devolve a linha criada, já com o `id`.

```ts app.ts
import express from 'express'
import { abrirBanco } from './banco.ts'
import { repositorioDeLivros } from './livros.repositorio.ts'

const livros = repositorioDeLivros(abrirBanco('biblioteca.db'))
const app = express()
app.use(express.json())

app.get('/livros', (req, res) => {
  res.json(livros.listar(String(req.query.titulo ?? '')))
})

app.post('/livros', (req, res) => {
  const { titulo, ano = null, exemplares = 1 } = req.body // valide antes
  res.status(201).json(livros.criar({ titulo, ano, exemplares }))
})

app.listen(3000)
```

```bash
curl http://localhost:3000/livros \
  -H 'Content-Type: application/json' -d '{"titulo":"Vidas Secas","ano":1938}'
```

```json Resposta
{"id":1,"titulo":"Vidas Secas","ano":1938,"exemplares":1}
```

Desligue o servidor, ligue de novo e pergunte:

```bash
curl http://localhost:3000/livros?titulo=vidas
```

```json Resposta
[{"id":1,"titulo":"Vidas Secas","ano":1938,"exemplares":1}]
```

O livro continua lá.

## O ponto de interrogação não é enfeite

O `?` marca um lugar. O valor segue **separado** do texto, e o banco nunca o confunde com um comando:

> [!nao] Colar o valor no texto
>
> Escrever a consulta com `${titulo}` no meio deixa quem digita `' OR 1=1 --` mudar o sentido do seu SQL. É a [injeção de SQL](/conceitos/sql-injection), uma das falhas mais antigas da internet.

> [!sim] Sempre com parâmetro
>
> `prepare('… WHERE titulo = ?')` e o valor à parte. Vale para todo banco e toda biblioteca.

## SQL, construtor ou ORM?

| | Você escreve | Ganha | Paga |
| --- | --- | --- | --- |
| **SQL puro** | A consulta | Controle total | Tipos à mão |
| [**Drizzle**](/conceitos/drizzle-no-express) | TypeScript parecido com SQL | Tipos automáticos | Mais uma camada |
| **Prisma** | Um esquema e chamadas de objeto | Consultas curtas | Mais distância do SQL |

Saber o SQL ajuda nos três.

> [!atencao] O SQLite do Node espera parado
>
> As chamadas são síncronas: enquanto uma consulta roda, o servidor não atende mais ninguém. Consultas curtas nem se notam. Uma de meio segundo trava todos. No Node 26 a classe passou a se chamar `Database`, e `DatabaseSync` continua como apelido. Os tipos ainda só conhecem o apelido.
