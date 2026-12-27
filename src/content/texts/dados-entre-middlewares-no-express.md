> [!definicao]
>
> Um middleware descobre algo, como **quem é a pessoa**, e a rota precisa saber. O lugar combinado para deixar isso é o **`res.locals`**, um objeto que nasce vazio **a cada pedido** e morre com a resposta.

> [!analogia] A bandeja do refeitório
>
> Você pega **uma bandeja limpa** na entrada. Em cada ponto, alguém põe algo: arroz, salada, suco. No caixa, olham o que há **na sua bandeja**, e não na do vizinho. No fim, ela vai para a pia. O `res.locals` é a bandeja do pedido.

```animacao
bandeja-do-refeitorio-express
```

## Deixar e pegar

```ts app.ts
import express from 'express'

const app = express()

app.use((req, res, next) => {
  res.locals.nome = req.get('X-Leitor') ?? 'visitante'
  next()
})

app.get('/ola', (req, res) => {
  res.json({ ola: res.locals.nome })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/ola -H 'X-Leitor: Ana'
curl http://localhost:3000/ola
```

```json Resposta
{"ola":"Ana"}
{"ola":"visitante"}
```

O segundo pedido **não vê** a Ana. Cada um tem a sua bandeja. As páginas montadas com [templates](/conceitos/templates-no-express) também enxergam o `res.locals`.

## Por que não uma variável?

O servidor é **um programa só**, atendendo muita gente ao mesmo tempo:

```ts vazamento.ts
import express from 'express'

const app = express()
let leitorAtual = '' // uma para todos: errado

app.get('/perfil', async (req, res) => {
  leitorAtual = req.get('X-Leitor') ?? 'visitante'
  await new Promise((pronto) => setTimeout(pronto, 100)) // finge consultar o banco
  res.json({ perfil: leitorAtual })
})

app.listen(3000)
```

Ana e Bruno pedem quase juntos:

```bash
curl http://localhost:3000/perfil -H 'X-Leitor: Ana' &
sleep 0.05
curl http://localhost:3000/perfil -H 'X-Leitor: Bruno'
wait
```

```json Resposta
{"perfil":"Bruno"}
{"perfil":"Bruno"}
```

A Ana recebeu o perfil **do Bruno**. Enquanto o pedido dela esperava o banco, o dele trocou a variável. Esse defeito não aparece no teste com uma pessoa só.

## Com tipos

O `res.locals` aceita qualquer coisa, então o TypeScript não ajuda. Declare o que existe ali, uma vez:

```ts tipos.ts
export interface Leitor {
  id: number
  nome: string
}

declare global {
  namespace Express {
    interface Locals {
      leitor?: Leitor
    }
  }
}
```

```ts identificar.ts
import type { RequestHandler } from 'express'
import type { Leitor } from './tipos.ts'

export const identificar: RequestHandler = (req, res, next) => {
  const leitor: Leitor = { id: 1, nome: 'Ana' } // viria da sessão
  res.locals.leitor = leitor
  next()
}

export const mostrarNome: RequestHandler = (req, res) => {
  res.json({ nome: res.locals.leitor?.nome ?? 'visitante' })
}
```

O editor agora completa `leitor`. O `?` lembra que ele **pode não estar lá**, se a etapa que o preenche não rodou.

## E o req.user?

Muito código põe os dados direto no pedido, como `req.user`. O [Passport](/conceitos/passport-no-express) faz isso. Funciona igual, e a declaração é parecida:

```ts tipos-req.ts
declare global {
  namespace Express {
    interface Request {
      leitorId?: number
    }
  }
}

export {}
```

Sem ela, aparece o conhecido *Property 'leitorId' does not exist on type 'Request'*.

| | `res.locals` | `req.algo` |
| --- | --- | --- |
| Feito para isso | Sim | Não, mas é costume |
| Visível nos templates | Sim | Não |
| Risco de bater com outro nome | Nenhum | Existe, como `req.session` |

> [!atencao] Longe da rota
>
> Uma função lá no fundo, que grava o log, precisa do número do pedido. Passar `res.locals` de mão em mão cansa. O `AsyncLocalStorage`, do Node, resolve: veja em [logs](/conceitos/logs-no-express).
