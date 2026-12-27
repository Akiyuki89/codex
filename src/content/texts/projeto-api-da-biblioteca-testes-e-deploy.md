> [!definicao]
>
> Uma API que funciona na sua máquina está **pela metade**. A outra metade é provar que ela **continua** funcionando depois de cada mudança e deixá-la rodando sem você por perto. Este artigo parte do [projeto anterior](/conceitos/projeto-api-da-biblioteca-com-express).

> [!analogia] A vistoria do carro
>
> O carro anda no quarteirão. Antes da estrada, alguém confere **freio, luz e pneu**, sempre na mesma ordem, com uma **prancheta**. Não é desconfiança do motorista. É que ninguém se lembra de tudo, todos os dias, sozinho.

```animacao
vistoria-do-carro-express
```

## Os testes

Instale o Supertest com `npm install --save-dev supertest @types/supertest`:

```ts test/emprestimos.test.ts
import assert from 'node:assert/strict'
import { it } from 'node:test'
import request from 'supertest'
import { criarApp } from '../src/app.ts'
import { abrirBanco } from '../src/banco.ts'

async function comUmLivro(exemplares: number) {
  const app = criarApp(abrirBanco(':memory:'))
  await request(app).post('/livros').send({ titulo: 'Torto Arado', exemplares }).expect(201)
  const emprestar = (leitor: string) =>
    request(app).post('/emprestimos').send({ livroId: 1, leitor })
  return { app, emprestar }
}

it('o último exemplar sai uma vez só', async () => {
  const { emprestar } = await comUmLivro(1)

  const respostas = await Promise.all([emprestar('Ana'), emprestar('Bruno')])

  assert.deepEqual(respostas.map((r) => r.status).sort(), [201, 409])
})

it('devolver libera o livro, e só uma vez', async () => {
  const { app, emprestar } = await comUmLivro(1)
  await emprestar('Ana').expect(201)

  await request(app).post('/emprestimos/1/devolver').expect(204)
  await request(app).post('/emprestimos/1/devolver').expect(404)

  const { body } = await request(app).get('/livros').expect(200)
  assert.equal(body.itens[0].exemplares, 1)
})

it('explica qual campo faltou', async () => {
  const { app } = await comUmLivro(1)

  const { body } = await request(app).post('/emprestimos').send({ livroId: 1 }).expect(400)

  assert.deepEqual(body.campos, ['leitor'])
})
```

```bash
node --test
```

```text Resposta resumida
✔ o último exemplar sai uma vez só
✔ devolver libera o livro, e só uma vez
✔ explica qual campo faltou
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
```

O segundo teste devolve **duas vezes** de propósito. Sem o `devolvido_em IS NULL` na consulta, o estoque ganharia um exemplar que não existe.

## Parar com calma

```ts src/server.ts
import { criarApp } from './app.ts'
import { abrirBanco } from './banco.ts'

const banco = abrirBanco(process.env.BANCO ?? 'biblioteca.db')
const app = criarApp(banco)
const servidor = app.listen(Number(process.env.PORT ?? 3000))

process.once('SIGTERM', () => {
  setTimeout(() => process.exit(1), 10_000).unref()
  servidor.close(() => {
    banco.close()
    console.log('encerrado')
  })
})
```

E, no `app.ts`, a rota de saúde, **antes** das outras:

```ts Em src/app.ts
app.get('/pronto', (req, res) => {
  banco.prepare('SELECT 1').get()
  res.sendStatus(200)
})
```

Se o banco falhar, o `prepare` lança o erro, e o tratador responde 500. É o sinal de que a plataforma precisa.

## Os comandos do projeto

```json package.json (trecho)
{
  "scripts": {
    "dev": "node --watch src/server.ts",
    "start": "node src/server.ts",
    "check": "tsc --noEmit",
    "test": "node --test"
  }
}
```

## A cada envio, a mesma vistoria

```yaml .github/workflows/testes.yml
name: testes
on: [push, pull_request]
permissions:
  contents: read
jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: npm
      - run: npm ci
      - run: npm run check
      - run: npm test
```

O `npm ci` instala **exatamente** o que está no `package-lock.json`. O Node roda TypeScript **sem conferir os tipos**, então o `check` precisa ser um passo.

## A imagem

A do artigo de [deploy](/conceitos/deploy-do-express) serve, com uma mudança: o arquivo do banco não pode morar **dentro** dela, ou some a cada versão.

```bash
docker build -t biblioteca .
docker run -d -p 127.0.0.1:3000:3000 \
  -v biblioteca-dados:/dados -e BANCO=/dados/biblioteca.db \
  --restart unless-stopped biblioteca
```

O programa roda como o usuário `node`, então a pasta precisa ser dele. No `Dockerfile`, antes do `USER node`, acrescente `RUN mkdir /dados && chown node /dados`.

O SQLite vive em **uma máquina só**. Para dois servidores ao mesmo tempo, troque o `banco.ts` por [PostgreSQL](/conceitos/postgresql-no-express). As funções passam a ser `async`, e as rotas e os testes quase não mudam.

## O que falta para gente de verdade

- [ ] [Login](/conceitos/login-no-express) e [autorização](/conceitos/autorizacao-no-express): hoje, qualquer um empresta em nome de qualquer um
- [ ] [Limite de requisições](/conceitos/limite-de-requisicoes-no-express)
- [ ] [Logs](/conceitos/logs-no-express) no lugar do `console.error`
- [ ] [Paginação](/conceitos/paginacao-no-express) completa e [documentação](/conceitos/openapi-no-express)
- [ ] Cópia de segurança do banco

> [!nao] Publicar esta API como está
>
> Sem login, ela é um exercício. Feche a lista acima antes de pôr o endereço na internet.

> [!atencao] Mude uma coisa e veja quebrar
>
> Tire o `AND exemplares > 0` do serviço e rode os testes. Um teste que nunca falhou ainda não provou nada.
