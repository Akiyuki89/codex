> [!definicao]
>
> Todos estes são **frameworks para o back-end em JavaScript**. A diferença está em **quanto cada um decide por você** e em onde ele roda.

> [!analogia] Morar em algum lugar
>
> O Express é um **terreno com água e luz**: você constrói como quiser. O Fastify é um terreno com **planta e fiação** já passadas. O NestJS é um **condomínio com regras**. O AdonisJS é a **casa mobiliada**. O Hono é um **trailer**: leve, estaciona em quase todo lugar.

```animacao
terreno-ou-casa-express
```

## Lado a lado

| | Express | Fastify | NestJS | AdonisJS | Hono |
| --- | --- | --- | --- | --- | --- |
| Estilo | Mínimo | Mínimo, com plugins | Estrutura com módulos | Tudo incluído | Mínimo |
| Validação | Você escolhe | Por JSON Schema | Com *pipes* | Própria (VineJS) | Você escolhe |
| Tipos do TypeScript | Pacote à parte | No próprio pacote | No próprio pacote | No próprio pacote | No próprio pacote |
| Banco e login | Você escolhe | Você escolhe | Integrações oficiais | Pacotes oficiais | Você escolhe |
| Onde roda | Node | Node | Node | Node | Node, Deno, Bun, Workers |

## O que pesa a favor do Express

- **Todo mundo conhece.** Contratar, perguntar e achar resposta fica mais curto.
- **Quase tudo tem encaixe.** Se um serviço tem biblioteca para Node, costuma ter exemplo com Express.
- **Muda devagar.** Mais de dez anos separam a versão 4 da 5. Um projeto antigo envelhece com calma.

## O que pesa contra

- **Nada vem decidido.** Dois projetos Express podem não se parecer em nada.
- **Tipos à parte.** Os tipos vêm do pacote `@types/express`, mantido pela comunidade.
- **Não é o mais rápido em teste sintético.** O Fastify costuma ganhar em testes que só medem o framework.

> [!atencao] Velocidade de framework quase nunca é o problema
>
> Se a consulta ao banco leva 20 ms, trocar o framework economiza uma fração de milissegundo. [Meça o seu caso](/conceitos/desempenho-no-express) antes de mudar por isso.

## Como escolher

| Se você… | Comece por |
| --- | --- |
| Está aprendendo como um servidor funciona | Express |
| Tem um serviço pequeno, ou um projeto Express que funciona | Express |
| Quer uma API com esquema em todas as rotas | [Fastify](/tecnologias/fastify) |
| Tem um time grande e quer regras iguais para todos | [NestJS](/tecnologias/nestjs) |
| Quer um site completo, com banco e login prontos | [AdonisJS](/tecnologias/adonisjs) |
| Vai rodar em Workers ou em mais de um ambiente | Hono |

## A mesma rota, em três deles

```js Express
import express from 'express'

const app = express()
app.get('/livros/:id', (req, res) => {
  res.json({ id: req.params.id })
})
```

```js Fastify
import Fastify from 'fastify'

const app = Fastify()
app.get('/livros/:id', async (req) => {
  return { id: req.params.id }
})
```

```js Hono
import { Hono } from 'hono'

const app = new Hono()
app.get('/livros/:id', (c) => {
  return c.json({ id: c.req.param('id') })
})
```

A ideia é a mesma nos três: endereço, função, resposta. Quem aprende bem um **leva quase tudo** para os outros.

> [!sim] Não troque por moda
>
> Um projeto Express com testes, validação e camadas claras vale mais do que uma reescrita. A maior parte do que faz uma API ser boa está nos próximos módulos, e não no nome do framework.
