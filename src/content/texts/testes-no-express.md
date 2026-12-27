> [!definicao]
>
> Um **teste de rota** envia um pedido ao seu app e **confere a resposta**: o status, os cabeçalhos, o corpo. Ele passa por tudo, do middleware ao tratador de erros. O **`node:test`** roda os testes, e o **Supertest** faz os pedidos.

> [!analogia] A colher na panela
>
> O cozinheiro **prova a sopa** direto da panela. Não precisa abrir o restaurante, pôr a mesa e chamar um garçom. E prova **a cada mudança**, porque é mais barato achar o sal errado na colher do que no prato do cliente.

```animacao
colher-na-panela-express
```

## Separar o app do listen

O teste importa o app. Se o arquivo já chama `listen`, importar **abre a porta**. Por isso os dois ficam [separados](/conceitos/app-do-express):

```ts src/app.ts
import express, { type ErrorRequestHandler } from 'express'
import { z } from 'zod'

const NovoLivro = z.object({ titulo: z.string().trim().min(1) })

export function criarApp() {
  const livros: { id: number; titulo: string }[] = []
  const app = express()
  app.use(express.json())

  app.get('/livros', (req, res) => {
    res.json({ itens: livros })
  })

  app.post('/livros', (req, res) => {
    const livro = { id: livros.length + 1, ...NovoLivro.parse(req.body) }
    livros.push(livro)
    res.status(201).location(`/livros/${livro.id}`).json(livro)
  })

  const tratarErro: ErrorRequestHandler = (erro, req, res, next) => {
    if (erro instanceof z.ZodError) {
      res.status(400).json({ erro: 'Dados inválidos' })
      return
    }
    next(erro)
  }
  app.use(tratarErro)
  return app
}
```

```ts src/server.ts
import { criarApp } from './app.ts'

criarApp().listen(3000)
```

É uma **função** que cria o app, e não um app pronto. Assim, cada teste ganha o seu, sem restos do anterior.

## Escrever o teste

```bash
npm install --save-dev supertest @types/supertest
```

```ts test/livros.test.ts
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import request from 'supertest'
import { criarApp } from '../src/app.ts'

describe('POST /livros', () => {
  it('cadastra e devolve o endereço', async () => {
    const app = criarApp()

    const resposta = await request(app)
      .post('/livros')
      .send({ titulo: 'Torto Arado' })
      .expect(201)
      .expect('Location', '/livros/1')

    assert.deepEqual(resposta.body, { id: 1, titulo: 'Torto Arado' })
  })

  it('recusa um livro sem título', async () => {
    const app = criarApp()

    await request(app).post('/livros').send({ titulo: '  ' }).expect(400)

    const lista = await request(app).get('/livros').expect(200)
    assert.deepEqual(lista.body.itens, [])
  })
})
```

```bash
node --test
```

```text Resposta resumida
▶ POST /livros
  ✔ cadastra e devolve o endereço
  ✔ recusa um livro sem título
✔ POST /livros
ℹ tests 2
ℹ suites 1
ℹ pass 2
ℹ fail 0
```

O Node encontra sozinho os arquivos da pasta `test`. Repare no segundo teste: ele confere o status **e** que nada foi gravado.

Cada `request(app)` abre uma porta livre só para aquele pedido e fecha em seguida. Você não escolhe número nem espera nada.

## Quando falha

Se o teste esperasse 404 em `/livros`, o Supertest diria o que veio no lugar:

```text Trecho da resposta
test at test/falha.test.ts:5:1
  Error: expected 404 "Not Found", got 200 "OK"
```

## Os comandos

| Comando | Faz |
| --- | --- |
| `node --test` | Roda todos |
| `node --test --watch` | Roda de novo a cada mudança |
| `node --test --test-name-pattern="recusa"` | Só os que têm esse nome |
| `node --test --experimental-test-coverage` | Mostra que linhas nenhum teste tocou |

O **Vitest** funciona igual com o Supertest. Mudam os `import` e o `expect`. Se o seu front-end já usa Vitest, ter um só executor é um bom motivo.

## O que testar primeiro

- O caminho que dá certo, uma vez por rota.
- Cada recusa: dados inválidos, coisa que não existe, [pessoa sem permissão](/conceitos/testes-de-login-no-express).
- O defeito que apareceu em produção, **antes** de corrigir.

A regra de negócio pura, sem HTTP, merece testes próprios, direto na [função de serviço](/conceitos/camadas-no-express). São mais curtos e rodam mais rápido.

> [!nao] Um teste que depende do anterior
>
> “O segundo só passa se o primeiro rodou.” Um dia a ordem muda, e os dois quebram. Cada teste monta o que precisa.

> [!atencao] Sem o Supertest também dá
>
> `app.listen(0)` escolhe uma porta livre, e o `fetch` do Node faz o pedido. São algumas linhas a mais, e uma dependência a menos.
