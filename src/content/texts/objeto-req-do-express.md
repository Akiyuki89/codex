> [!definicao]
>
> O **`req`** (de *request*) é o objeto que descreve **o pedido**. É o mesmo objeto do [servidor HTTP do Node](/conceitos/servidor-http-no-node), com atalhos que o Express acrescenta.

> [!analogia] O envelope
>
> Num envelope há o **destinatário**, o **carimbo**, o **remetente** e, dentro, a **carta**. Cada informação tem o seu lugar, e quem trabalha na agência sabe onde olhar. O remetente, porém, é a própria pessoa que escreve. Nada impede que ela **invente** um.

```animacao
partes-do-envelope-express
```

## De onde vêm os dados

Um pedido só, com informação nos quatro lugares:

```ts app.ts
import express from 'express'

const app = express()
app.use(express.json())

app.post('/livros/:id/avaliacoes', (req, res) => {
  res.json({
    caminho: req.params,
    query: req.query,
    corpo: req.body,
    idioma: req.get('Accept-Language'),
  })
})
app.listen(3000)
```

```bash
curl -X POST 'http://localhost:3000/livros/7/avaliacoes?aviso=sim' \
  -H 'Content-Type: application/json' \
  -H 'Accept-Language: pt-BR' \
  -d '{"nota":5}' | jq
```

```json Resposta
{
  "caminho": {
    "id": "7"
  },
  "query": {
    "aviso": "sim"
  },
  "corpo": {
    "nota": 5
  },
  "idioma": "pt-BR"
}
```

O `| jq` no fim só arruma o JSON em linhas. É um programa à parte, e a resposta é a mesma sem ele.

| Lugar | Propriedade | Serve para |
| --- | --- | --- |
| Caminho | [`req.params`](/conceitos/parametros-de-rota-no-express) | Dizer **qual** coisa |
| Depois do `?` | [`req.query`](/conceitos/query-string-no-express) | Filtrar e ajustar |
| Corpo | [`req.body`](/conceitos/corpo-da-requisicao-no-express) | Mandar dados |
| Cabeçalhos | `req.get('Nome')` | Informações sobre o pedido |

## Sobre o pedido

| Propriedade | O que diz | Exemplo |
| --- | --- | --- |
| `req.method` | O método | `GET` |
| `req.originalUrl` | O endereço completo, como chegou | `/sobre-voce?x=1` |
| `req.path` | Só o caminho, sem a query | `/sobre-voce` |
| `req.protocol` | `http` ou `https` | `http` |
| `req.hostname` | O nome do servidor que foi pedido | `localhost` |
| `req.ip` | O endereço de quem se conectou | `127.0.0.1` |
| `req.secure` | Se veio por HTTPS | `false` |

Na sua máquina, o `req.ip` pode aparecer como `::1` ou `::ffff:127.0.0.1`. São outras formas de escrever “este mesmo computador”.

Atrás de um [proxy](/conceitos/trust-proxy-no-express), `ip`, `protocol` e `hostname` mostram os dados **do proxy**, até você configurar o `trust proxy`.

## Cabeçalhos

Um **cabeçalho** é um par nome e valor que viaja junto do pedido. O `req.get` ignora maiúsculas e minúsculas:

```ts cabecalhos.ts
import express from 'express'

const app = express()

app.get('/cabecalhos', (req, res) => {
  res.json({
    navegador: req.get('user-agent'),
    ausente: req.get('X-Inventado') ?? null,
    aceitaHtml: req.accepts('html') !== false,
  })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/cabecalhos -H 'Accept: application/json'
```

```json Resposta
{"navegador":"curl/8.18.0","ausente":null,"aceitaHtml":false}
```

- Um cabeçalho que não veio é `undefined`.
- **`req.accepts('html')`** responde se o cliente aceita aquele formato. Aqui ele só queria JSON.
- **`req.is('json')`** responde qual é o formato do corpo que **chegou**.

## Nada disso é prova

> [!nao] Confiar no que o cliente escreve
>
> `X-Usuario: diretora`, `?admin=true` e `"papel":"admin"` são só texto que alguém digitou. Quem usa `curl` manda o que quiser.

> [!sim] Conferir
>
> A identidade vem de uma [sessão](/conceitos/sessoes-no-express) ou de um [token assinado](/conceitos/jwt-no-express). O resto passa pela [validação](/conceitos/validacao-no-express).

> [!atencao] req.body é undefined
>
> Sem um leitor de corpo ligado, ou sem corpo no pedido, o `req.body` é `undefined` no Express 5. Na versão 4, o segundo caso dava um objeto vazio. `req.body.titulo` nesse caso derruba a rota com um erro.
