> [!definicao]
>
> Toda resposta HTTP traz um **status** (um número que resume o que houve) e **cabeçalhos** (informações sobre ela). O seu código decide o que fazer olhando os dois **antes** de ler o corpo.

> [!analogia] O carimbo da encomenda
>
> **Entregue** (2xx). **Mudou de endereço** (3xx). **Endereço errado, a culpa é sua** (4xx). **Nosso caminhão quebrou** (5xx). Cada carimbo pede uma atitude: corrigir o endereço ou tentar amanhã. E há o caso em que **ninguém voltou**: não há nem carimbo.

```animacao
carimbo-da-encomenda-js
```

## Os que aparecem toda semana

| Status | Significa | O que fazer |
| --- | --- | --- |
| 200, 201 | Certo; criado | Seguir |
| 204 | Certo, sem conteúdo | **Não** chame `.json()` |
| 400, 422 | Dados inválidos | Mostrar o erro no campo |
| 401 | Não sei quem é você | Mandar entrar |
| 403 | Sei quem é, e não pode | Avisar |
| 404 | Não existe | Mostrar "não encontrado" |
| 409 | Conflito | Recarregar e tentar |
| 429 | Pedidos demais | Esperar |
| 500, 502, 503 | O servidor falhou | Tentar de novo mais tarde |

## Um erro que carrega a etiqueta

```js cliente.js
class ErroHttp extends Error {
  constructor(resposta, corpo) {
    super(corpo?.erro ?? `HTTP ${resposta.status}`)
    this.name = 'ErroHttp'
    this.status = resposta.status
    this.corpo = corpo
  }
}

async function pedir(url, opcoes) {
  const r = await fetch(url, opcoes)
  if (r.status === 204) return null

  const ehJson = r.headers.get('content-type')?.includes('json')
  const corpo = ehJson ? await r.json() : await r.text()

  if (!r.ok) throw new ErroHttp(r, ehJson ? corpo : null)
  return corpo
}

for (const rota of ['certo', 'vazio', 'invalido', 'quebrou']) {
  try {
    console.log(rota, '→', await pedir(`http://localhost:4873/${rota}`))
  } catch (e) {
    console.log(rota, '→', e.name, e.status, '-', e.message)
  }
}
```

```text saída
certo → { sabor: 'uva' }
vazio → null
invalido → ErroHttp 422 - bolas deve ser de 1 a 5
quebrou → ErroHttp 502 - HTTP 502
```

O caso `quebrou` é o famoso **`Unexpected token '<'`**: o servidor mandou uma página HTML de erro, e alguém tentou ler como JSON. Conferir o `content-type` evita isso.

## Quando ninguém responde

```js ninguem.js
try {
  await fetch('http://localhost:4999/')
} catch (erro) {
  console.log(erro.name, '-', erro.message, '-', erro.cause.code)
}
```

O resultado:

```text saída
TypeError - fetch failed - ECONNREFUSED
```

No navegador a mensagem é outra (`Failed to fetch` no Chrome), e sem detalhes: pode ser internet, endereço ou CORS.

## Cabeçalhos

```js cabecalhos.js
const h = new Headers({ 'Content-Type': 'application/json' })
h.append('X-Loja', 'centro')

console.log(h.get('content-type'), h.has('x-loja'))
console.log([...h])
```

O resultado:

```text saída
application/json true
[ [ 'content-type', 'application/json' ], [ 'x-loja', 'centro' ] ]
```

Maiúsculas não importam. De outro domínio, o navegador só deixa ler os que o servidor liberar em `Access-Control-Expose-Headers`.

> [!atencao] Status 200 com erro dentro
>
> Algumas APIs respondem sempre 200, com `{ "sucesso": false }`. Nesse caso `response.ok` mente para você. Leia a documentação e trate isso **em um só lugar**, na função que faz os pedidos.
