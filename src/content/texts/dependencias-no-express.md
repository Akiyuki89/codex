> [!definicao]
>
> Uma **dependência** é tudo que o seu código **usa e não faz**: o banco, o envio de e-mail, o relógio. **Injetar** é receber isso **por parâmetro**, em vez de buscar por conta própria.

> [!analogia] A furadeira de tomada
>
> A furadeira não tem uma usina dentro. Ela tem um **plugue**. Em casa, liga na parede. Na obra, no gerador. Na loja, o vendedor testa numa tomada qualquer. Se a usina viesse **soldada** nela, só funcionaria em um lugar.

```animacao
furadeira-de-tomada-express
```

## Soldado

```ts Soldado
import { enviarEmail } from './email.ts'
import { banco } from './banco.ts'

rotas.post('/', async (req, res) => {
  await banco.salvar(req.body)
  await enviarEmail(req.body.email, 'Livro reservado')
  res.sendStatus(201)
})
```

Para testar essa rota, você **envia um e-mail de verdade** e grava em um banco de verdade.

## Com plugue

```ts reservas.rotas.ts
import { Router } from 'express'

export interface Dependencias {
  salvar(livroId: number, email: string): Promise<{ id: number }>
  avisar(email: string, assunto: string): Promise<void>
  agora(): Date
}

export function rotasDeReservas({ salvar, avisar, agora }: Dependencias) {
  const rotas = Router()

  rotas.post('/', async (req, res) => {
    const { livroId, email } = req.body
    const reserva = await salvar(livroId, email)
    await avisar(email, 'Livro reservado')

    const validade = new Date(agora().getTime() + 2 * 24 * 60 * 60 * 1000)
    res.status(201).json({ ...reserva, retirarAte: validade.toISOString() })
  })

  return rotas
}
```

A rota não sabe **quem** avisa nem **que horas são**. Só sabe pedir.

```ts app.ts
import express from 'express'
import { rotasDeReservas, type Dependencias } from './reservas.rotas.ts'

export function criarApp(dependencias: Dependencias) {
  const app = express()
  app.use(express.json())
  app.use('/reservas', rotasDeReservas(dependencias))
  return app
}
```

## Um lugar para montar

Só o arquivo que **liga** o servidor conhece as peças reais. O nome disso é *composition root*, a raiz da montagem:

```ts servidor.ts
import { criarApp } from './app.ts'

let proximoId = 1

const app = criarApp({
  salvar: async () => ({ id: proximoId++ }), // aqui entraria o banco
  avisar: async (email, assunto) => {
    console.log(`para ${email}: ${assunto}`) // aqui entraria o e-mail
  },
  agora: () => new Date(),
})

app.listen(3000)
```

## No teste, outra tomada

```ts reservas.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import request from 'supertest'
import { criarApp } from './app.ts'

test('a reserva vale por dois dias e avisa o leitor', async () => {
  const avisos: string[] = []
  const app = criarApp({
    salvar: async () => ({ id: 42 }),
    avisar: async (email) => {
      avisos.push(email)
    },
    agora: () => new Date('2026-12-27T10:00:00Z'),
  })

  const resposta = await request(app)
    .post('/reservas')
    .send({ livroId: 1, email: 'ana@example.com' })

  assert.equal(resposta.status, 201)
  assert.equal(resposta.body.retirarAte, '2026-12-29T10:00:00.000Z')
  assert.deepEqual(avisos, ['ana@example.com'])
})
```

```bash
node --test reservas.test.ts
```

```text Resposta
✔ a reserva vale por dois dias e avisa o leitor (19.257413ms)
ℹ tests 1
ℹ pass 1
ℹ fail 0
```

Nenhum e-mail saiu, nenhum banco foi ligado, e o relógio marcou o dia que você quis. Mais em [testes](/conceitos/testes-no-express).

## Precisa de uma biblioteca?

Em geral, não. Parâmetro de função resolve até projetos grandes. Recipientes automáticos, como os do [NestJS](/conceitos/dependency-injection), valem quando há **centenas** de peças e montar à mão cansa.

| Injete | Importe direto |
| --- | --- |
| Banco, e-mail, serviço de pagamento | Funções puras, como formatar um nome |
| Relógio e sorteio, se a regra depende deles | O Zod, o próprio Express |
| Tudo que você troca no teste | Tudo que você nunca trocaria |

> [!nao] Criar a conexão dentro da rota
>
> `new Pool()` a cada pedido abre conexões até o banco recusar. Crie **uma** vez, na montagem, e passe adiante.

> [!atencao] Sinal de que passou do ponto
>
> Uma função que recebe doze dependências está fazendo o trabalho de três. O problema não é a injeção: ela só deixou o excesso **visível**.
