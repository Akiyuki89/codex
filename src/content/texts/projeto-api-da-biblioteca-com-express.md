> [!definicao]
>
> Uma API para uma **biblioteca de bairro**: listar livros, emprestar e devolver. É pequena de propósito, mas tem a **forma** de um projeto de verdade: camadas, transação, validação e um só lugar para os erros.

> [!analogia] A maquete do arquiteto
>
> A maquete cabe na mesa, mas tem **tudo no lugar**: portas, escada, encanamento desenhado. Quem entende a maquete encontra a cozinha no prédio pronto. Este projeto é a maquete. O seu sistema terá mais andares, com o mesmo desenho.

```animacao
maquete-do-arquiteto-express
```

## O desenho

```arvore
src/
├── server.ts  # abre a porta
├── app.ts  # junta tudo
├── rotas.ts  # confere os dados e responde
├── emprestimos.servico.ts  # decide se pode
├── banco.ts  # guarda
└── erros.ts  # traduz o que deu errado
```

Comece como no [encurtador](/conceitos/projeto-encurtador-de-links-com-express), com `npm install express zod helmet`.

## Os erros e o banco

```ts src/erros.ts
import { STATUS_CODES } from 'node:http'
import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'

export class ErroDaApi extends Error {
  readonly status: number
  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.status = status
  }
}

export const tratarErros: ErrorRequestHandler = (erro, req, res, next) => {
  if (res.headersSent) return next(erro)

  const campos = erro instanceof ZodError ? erro.issues.map((i) => i.path.join('.')) : undefined
  const status: number = campos ? 400 : (erro.status ?? 500)
  if (status >= 500) console.error(erro)

  const detail = status >= 500 ? 'Erro interno' : campos ? 'Dados inválidos' : erro.message
  res.status(status).type('application/problem+json')
  res.json({ title: STATUS_CODES[status], status, detail, campos })
}
```

```ts src/banco.ts
import { DatabaseSync } from 'node:sqlite'

export function abrirBanco(caminho: string) {
  const banco = new DatabaseSync(caminho, { timeout: 5000 })
  banco.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS livros (
      id INTEGER PRIMARY KEY,
      titulo TEXT NOT NULL,
      exemplares INTEGER NOT NULL CHECK (exemplares >= 0)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS emprestimos (
      id INTEGER PRIMARY KEY,
      livro_id INTEGER NOT NULL REFERENCES livros (id),
      leitor TEXT NOT NULL,
      devolvido_em TEXT
    ) STRICT;
  `)
  return banco
}
export type Banco = ReturnType<typeof abrirBanco>

export function emTransacao<T>(banco: Banco, trabalho: () => T): T {
  banco.exec('BEGIN IMMEDIATE')
  try {
    const resultado = trabalho()
    banco.exec('COMMIT')
    return resultado
  } catch (erro) {
    banco.exec('ROLLBACK')
    throw erro
  }
}
```

## A regra

```ts src/emprestimos.servico.ts
import { emTransacao, type Banco } from './banco.ts'
import { ErroDaApi } from './erros.ts'

export function emprestar(banco: Banco, livroId: number, leitor: string) {
  return emTransacao(banco, () => {
    const baixa = banco
      .prepare('UPDATE livros SET exemplares = exemplares - 1 WHERE id = ? AND exemplares > 0')
      .run(livroId)

    if (baixa.changes === 0) {
      const existe = banco.prepare('SELECT 1 FROM livros WHERE id = ?').get(livroId)
      if (!existe) throw new ErroDaApi(404, 'Livro não encontrado')
      throw new ErroDaApi(409, 'Todos os exemplares estão emprestados')
    }
    return banco
      .prepare('INSERT INTO emprestimos (livro_id, leitor) VALUES (?, ?) RETURNING id, leitor')
      .get(livroId, leitor)
  })
}

export function devolver(banco: Banco, id: number) {
  emTransacao(banco, () => {
    const fechado = banco
      .prepare(`UPDATE emprestimos SET devolvido_em = datetime('now')
                WHERE id = ? AND devolvido_em IS NULL RETURNING livro_id`)
      .get(id)
    if (!fechado) throw new ErroDaApi(404, 'Não há empréstimo aberto com esse número')

    banco
      .prepare('UPDATE livros SET exemplares = exemplares + 1 WHERE id = ?')
      .run(fechado.livro_id as number)
  })
}
```

A regra não conhece `req` nem `res`. Poderia ser chamada por um programa de terminal.

## As rotas e o app

```ts src/rotas.ts
import { Router } from 'express'
import { z } from 'zod'
import type { Banco } from './banco.ts'
import { devolver, emprestar } from './emprestimos.servico.ts'

const Id = z.coerce.number().int().positive()
const NovoLivro = z.object({
  titulo: z.string().trim().min(1).max(200),
  exemplares: z.int().min(1).max(999),
})
const NovoEmprestimo = z.object({ livroId: z.int(), leitor: z.string().trim().min(2).max(80) })

export function criarRotas(banco: Banco) {
  const rotas = Router()

  rotas.get('/livros', (req, res) => {
    const itens = banco.prepare('SELECT id, titulo, exemplares FROM livros LIMIT 50').all()
    res.json({ itens })
  })
  rotas.post('/livros', (req, res) => {
    const { titulo, exemplares } = NovoLivro.parse(req.body)
    const livro = banco
      .prepare('INSERT INTO livros (titulo, exemplares) VALUES (?, ?) RETURNING *')
      .get(titulo, exemplares)
    res.status(201).json(livro)
  })
  rotas.post('/emprestimos', (req, res) => {
    const { livroId, leitor } = NovoEmprestimo.parse(req.body)
    res.status(201).json(emprestar(banco, livroId, leitor))
  })
  rotas.post('/emprestimos/:id/devolver', (req, res) => {
    devolver(banco, Id.parse(req.params.id))
    res.sendStatus(204)
  })
  return rotas
}
```

```ts src/app.ts
import express from 'express'
import helmet from 'helmet'
import type { Banco } from './banco.ts'
import { ErroDaApi, tratarErros } from './erros.ts'
import { criarRotas } from './rotas.ts'

export function criarApp(banco: Banco) {
  const app = express()
  app.use(helmet())
  app.use(express.json({ limit: '20kb' }))
  app.use(criarRotas(banco))
  app.use(() => {
    throw new ErroDaApi(404, 'Endereço não encontrado')
  })
  app.use(tratarErros)
  return app
}
```

```ts src/server.ts
import { criarApp } from './app.ts'
import { abrirBanco } from './banco.ts'

criarApp(abrirBanco('biblioteca.db')).listen(3000)
```

## Funcionando

Um livro com **um** exemplar, e duas pessoas querendo:

```bash
curl http://localhost:3000/livros -H 'Content-Type: application/json' \
  -d '{"titulo":"Torto Arado","exemplares":1}'

for leitor in Ana Bruno; do
  curl http://localhost:3000/emprestimos -H 'Content-Type: application/json' \
    -d "{\"livroId\":1,\"leitor\":\"$leitor\"}"
done
```

```json Resposta
{"id":1,"titulo":"Torto Arado","exemplares":1}
{"id":1,"leitor":"Ana"}
{"title":"Conflict","status":409,"detail":"Todos os exemplares estão emprestados"}
```

> [!nao] Copiar as camadas para uma API de três rotas
>
> Se o projeto é do tamanho do [encurtador](/conceitos/projeto-encurtador-de-links-com-express), dois arquivos bastam. Separe quando um arquivo começar a cansar.

> [!atencao] O próximo passo
>
> A [segunda parte](/conceitos/projeto-api-da-biblioteca-testes-e-deploy) testa esta API, ensina o servidor a parar com calma e monta a imagem para publicar.
