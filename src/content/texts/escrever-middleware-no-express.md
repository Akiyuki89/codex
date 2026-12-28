> [!definicao]
>
> Escrever um **middleware próprio** é escrever uma função `(req, res, next)`. Quando ela precisa de **opções**, você escreve uma função que **recebe as opções e devolve** o middleware pronto.

> [!analogia] O carimbo sob medida
>
> Na gráfica, você diz o texto e recebe um **carimbo pronto**. O texto foi escolhido **uma vez**, na encomenda. Depois é só carimbar, folha por folha, sem repetir o pedido. A função de fora é a gráfica. A de dentro é o carimbo.

```animacao
carimbo-sob-medida-express
```

## O simples

O tipo `RequestHandler` já traz `req`, `res` e `next` com os tipos certos:

```ts sem-cache.ts
import type { RequestHandler } from 'express'

export const semCache: RequestHandler = (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
}
```

Quem usa **não chama** a função: entrega o nome. `app.use(semCache)`, sem parênteses.

## O que aceita opções

A biblioteca só abre em certas horas. O horário é uma escolha de quem usa:

```ts horario.ts
import type { RequestHandler } from 'express'

interface Opcoes {
  abre: number
  fecha: number
  agora?: () => Date
}

export function horarioDeFuncionamento({
  abre,
  fecha,
  agora = () => new Date(),
}: Opcoes): RequestHandler {
  if (abre >= fecha) {
    throw new Error('A biblioteca precisa abrir antes de fechar')
  }

  return (req, res, next) => {
    const hora = agora().getHours()
    if (hora >= abre && hora < fecha) {
      next()
      return
    }
    res.status(503).json({ erro: `Aberto das ${abre}h às ${fecha}h` })
  }
}
```

```ts app.ts
import express from 'express'
import { horarioDeFuncionamento } from './horario.ts'

const app = express()

app.use('/emprestimos', horarioDeFuncionamento({
  abre: 8,
  fecha: 18,
  agora: () => new Date(2026, 11, 27, 22, 0), // dez da noite, só para testar
}))

app.get('/emprestimos', (req, res) => {
  res.json([])
})

app.listen(3000)
```

```bash
curl http://localhost:3000/emprestimos
```

```json Resposta
{"erro":"Aberto das 8h às 18h"}
```

Aqui há parênteses: `horarioDeFuncionamento({…})` **fabrica** o middleware. Repare em duas escolhas:

- **O erro de configuração aparece ao ligar.** Trocar os horários derruba o programa na hora, e não no primeiro cliente.
- **O relógio é uma opção.** O teste finge ser dez da noite sem esperar a noite chegar.

## Uma vez ou a cada pedido?

Tudo que está na função de **fora** roda uma vez, ao ligar. A de **dentro** roda a cada pedido:

```ts lista.ts
import { readFileSync } from 'node:fs'
import type { RequestHandler } from 'express'

export function bloquear(arquivo: string): RequestHandler {
  const lista = readFileSync(arquivo, 'utf8').split('\n').filter(Boolean)
  const bloqueados = new Set(lista) // uma vez só

  return (req, res, next) => {
    if (req.ip && bloqueados.has(req.ip)) {
      res.sendStatus(403)
      return
    }
    next()
  }
}
```

Ler o arquivo dentro do middleware faria uma leitura de disco por pedido.

## Com trabalho que demora

Um middleware pode ser `async`. Se a promessa falhar, o Express 5 leva o erro ao [tratador](/conceitos/erros-assincronos-no-express) sozinho. Só não esqueça o `next()` depois do `await`.

> [!sim] Um middleware, uma tarefa
>
> Um confere o login, outro mede o tempo, outro põe cabeçalhos. Pequenos, eles se combinam em qualquer ordem e se testam sozinhos.

> [!nao] O middleware que faz tudo
>
> Autentica, busca o usuário, calcula a multa e grava o log. Ninguém consegue usar só uma parte.

> [!atencao] Erre cedo
>
> Confira as opções na função de fora e lance um erro se algo não fizer sentido. O `express.json({ limit: 'abacaxi' })` faz isso: o servidor nem liga.
