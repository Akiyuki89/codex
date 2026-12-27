> [!definicao]
>
> A [primeira parte](/conceitos/projeto-api-da-padaria-com-fastify) deixou a API respondendo. Agora ela ganha **testes**, uma **conferência automática** a cada envio de código e uma **imagem** para publicar. O código da API não muda em nada.

## Um banco só para os testes

```bash
npm install -D typescript @types/node @types/pg @electric-sql/pglite @electric-sql/pglite-socket
```

O **PGlite** é o PostgreSQL dentro do Node. Com o pacote `pglite-socket`, ele atende numa porta, e o app se conecta como se fosse um servidor comum:

```ts testes/preparo.ts
import { readFile } from 'node:fs/promises'
import { after, before, beforeEach } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { criarApp } from '../app.ts'

export const chave = 'chave-de-teste-com-mais-de-32-letras'
Object.assign(process.env, {
  DATABASE_URL: 'postgres://teste@127.0.0.1:5433/teste',
  CHAVE_DA_EQUIPE: chave,
})

const banco = new PGlite()
const servidor = new PGLiteSocketServer({ db: banco, port: 5433, maxConnections: 20 })
export const app = await criarApp()

before(async () => {
  await banco.exec(await readFile('tabelas.sql', 'utf8'))
  await servidor.start()
})
beforeEach(() => banco.exec('TRUNCATE produtos, encomendas RESTART IDENTITY'))
after(async () => {
  await app.close()
  await servidor.stop()
  await banco.close()
})

export const cadastrar = (dados = {}) => app.inject({
  method: 'POST',
  url: '/produtos',
  headers: { 'x-chave': chave },
  payload: { nome: 'Sonho', centavos: 650, estoque: 10, ...dados },
})

export const encomendar = (dados = {}) => app.inject({
  method: 'POST',
  url: '/encomendas',
  payload: { produto: 1, cliente: 'Ana', quantidade: 1, ...dados },
})
```

As duas funções do fim evitam repetir o pedido inteiro em cada teste. Cada um muda só o que importa para ele.

## Os testes

```ts testes/api.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { app, cadastrar, encomendar } from './preparo.ts'

const estoque = async () => (await app.inject('/produtos')).json()[0].estoque

test('visitante não cadastra produto', async () => {
  const resposta = await cadastrar()
  assert.equal(resposta.statusCode, 201)

  const semChave = await app.inject({ method: 'POST', url: '/produtos', payload: {} })
  assert.equal(semChave.statusCode, 401)
})

test('recusa nome repetido', async () => {
  await cadastrar()
  assert.equal((await cadastrar()).statusCode, 409)
})

test('calcula o total com o preço do banco', async () => {
  await cadastrar({ centavos: 650 })
  const resposta = await encomendar({ quantidade: 4, total: 1 })
  assert.deepEqual(resposta.json(), { id: 1, total: 2600 })
  assert.equal(await estoque(), 6)
})

test('dez pedidos ao mesmo tempo não vendem além do estoque', async () => {
  await cadastrar({ estoque: 3 })
  const respostas = await Promise.all(Array.from({ length: 10 }, () => encomendar()))
  const contar = (status: number) => respostas.filter((r) => r.statusCode === status).length
  assert.deepEqual([contar(201), contar(409)], [3, 7])
  assert.equal(await estoque(), 0)
})

test('erro interno não conta detalhes', async (t) => {
  t.mock.method(app.pg, 'query', (async () => { throw new Error('senha do banco: 123') }) as never)
  const resposta = await app.inject('/produtos')
  assert.equal(resposta.statusCode, 500)
  assert.deepEqual(resposta.json(), { erro: 'Erro interno' })
})
```

```bash
node --test
```

```text
✔ visitante não cadastra produto
✔ recusa nome repetido
✔ calcula o total com o preço do banco
✔ dez pedidos ao mesmo tempo não vendem além do estoque
✔ erro interno não conta detalhes
ℹ tests 5
ℹ pass 5
ℹ fail 0
```

O quarto teste é o mais valioso. Tire o `AND estoque >= $2` do `UPDATE`, e ele falha: o `CHECK` da tabela ainda segura o estoque, mas sete clientes recebem um erro 500 em vez de um "não há estoque".

> [!nao] O que este banco não prova
>
> O PGlite atende **uma transação por vez**. Ele confere a conta, e não a disputa entre conexões. Antes de publicar, rode os mesmos testes contra um PostgreSQL comum: basta trocar a `DATABASE_URL` e o preparo.

## Os comandos do projeto

```json package.json
{
  "name": "padaria",
  "type": "module",
  "private": true,
  "scripts": {
    "dev": "node --watch --env-file=.env servidor.ts",
    "test": "node --test",
    "tipos": "tsc --noEmit"
  }
}
```

## A cada envio

```yaml .github/workflows/conferir.yml
name: conferir
on: [push, pull_request]
jobs:
  conferir:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with: { node-version: 26, cache: npm }
      - run: npm ci
      - run: npm run tipos
      - run: npm test
```

Com o PGlite, não é preciso subir um banco no GitHub. Mais em [CI de projeto Node](/conceitos/ci-de-projeto-node).

## A imagem

```dockerfile Dockerfile
FROM node:26-slim AS dependencias
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0
COPY --from=dependencias /app/node_modules ./node_modules
COPY package.json app.ts servidor.ts tabelas.sql ./
COPY plugins ./plugins
COPY rotas ./rotas
USER node
CMD ["node", "servidor.ts"]
```

A pasta `testes` e o `.env` ficam de fora. O resto está explicado em [colocar no ar](/conceitos/deploy-do-fastify).

## A ordem de publicar

1. A conferência automática passou.
2. Crie um segredo novo e grave na hospedagem: `CHAVE_DA_EQUIPE` e `DATABASE_URL`.
3. Rode o `tabelas.sql` no banco de produção.
4. Suba a versão nova e espere o `/vivo` responder.
5. Só então mande as visitas para ela e [encerre](/conceitos/encerramento-limpo-no-fastify) a antiga.
6. Cadastre um produto e faça uma encomenda de verdade.

> [!nao] O CREATE TABLE IF NOT EXISTS engana
>
> Ele cria a tabela que falta, mas **não altera** a que já existe. Na primeira mudança de coluna, passe a usar migrações numeradas, como as do [Drizzle](/conceitos/drizzle-no-fastify).

> [!sim] O primeiro dia no ar
>
> Olhe os [logs](/conceitos/logs-em-producao-no-fastify) por erros 500 e pelos `responseTime` mais altos. Eles dizem o que arrumar melhor do que qualquer lista.

> [!atencao] O que foi executado aqui
>
> A API, os cinco testes e a conferência de tipos rodaram de verdade. O arquivo do GitHub e o Dockerfile seguem a documentação e não foram executados nesta trilha.
