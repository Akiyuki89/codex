> [!definicao]
>
> Um **teste de integração** confere se as partes **funcionam juntas**. Um **mock** é um substituto de mentira para algo que não dá para usar no teste: a API de outra empresa, o envio de e-mail.

> [!analogia] O ensaio da peça
>
> No ensaio geral, os atores são **os de verdade**, com o cenário de verdade. Mas a **chuva** é um regador, e o **dinheiro**, papel pintado. Se trocarmos também os atores por bonecos, o que estamos ensaiando?

```animacao
ensaio-da-peca-js
```

## Uma rota de verdade

Subimos o servidor em uma porta livre, fazemos pedidos reais e conferimos a resposta:

```js app.js
import { createServer } from 'node:http'

export function criarApp({ buscarCotacao }) {
  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x')
    if (url.pathname !== '/preco') return res.writeHead(404).end()

    const cotacao = await buscarCotacao()
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ reais: 2 * cotacao }))
  })
}
```

```js app.test.js
import { afterAll, beforeAll, expect, test } from 'vitest'
import { criarApp } from './app.js'

let servidor, base

beforeAll(async () => {
  servidor = criarApp({ buscarCotacao: async () => 5 })   // só isto é de mentira
  await new Promise((ok) => servidor.listen(0, ok))
  base = `http://localhost:${servidor.address().port}`
})
afterAll(() => servidor.close())

test('converte pela cotação do dia', async () => {
  const r = await fetch(`${base}/preco`)
  expect(r.status).toBe(200)
  expect(await r.json()).toEqual({ reais: 10 })
})

test('rota desconhecida dá 404', async () => {
  const r = await fetch(`${base}/xis`)
  expect(r.status).toBe(404)
})
```

```text npx vitest run
 ✓ app.test.js > converte pela cotação do dia
 ✓ app.test.js > rota desconhecida dá 404

 Test Files  1 passed (1)
      Tests  2 passed (2)
```

A porta `0` pede ao sistema **qualquer porta livre**. A cotação, que viria de outra empresa, foi **entregue de fora**: por isso trocá-la foi uma linha.

## Quando não dá para entregar de fora

| Ferramenta | Imita | Observação |
| --- | --- | --- |
| Parâmetro | O que você quiser | A mais limpa |
| `vi.mock('./email.js')` | Um módulo inteiro | Prende o teste ao nome do arquivo |
| `vi.spyOn(globalThis, 'fetch')` | O `fetch` | Serve para um caso |
| **MSW** | A rede, no nível do HTTP | O seu código usa o `fetch` de verdade |

O MSW (*Mock Service Worker*) responde aos pedidos por você, nos testes e também no navegador:

```js
http.get('https://api.exemplo/cotacao', () => HttpResponse.json({ dolar: 5 }))
```

## E o banco de dados?

Prefira um **banco de verdade**, criado só para os testes: em um container, ou o SQLite em memória se as diferenças não importarem. Um banco de mentira aceita o SQL errado.

## O que imitar

| Imite | Use de verdade |
| --- | --- |
| API de outra empresa, pagamento | As suas funções e classes |
| E-mail, SMS | O seu banco, de teste |
| O relógio e o sorteio | O formato dos dados |

> [!atencao] O mock que mente
>
> A API mudou `dolar` para `usd`. O seu mock continua respondendo `dolar`, os testes passam, e a produção cai. Valide a resposta real com um esquema, e tenha um teste que fale com a API de verdade de vez em quando.
