> [!definicao]
>
> O **reply** é o segundo parâmetro da sua função. Com ele você monta a **resposta**: o status, os cabeçalhos e o conteúdo.

> [!analogia] O embrulho do presente
>
> O **presente** é o conteúdo. A **etiqueta** diz de quem é e o que tem dentro: são os cabeçalhos. E o **sorriso ou a cara feia** de quem entrega já conta se deu certo: é o status. Depois que o pacote saiu da sua mão, não dá para trocar a etiqueta.

```animacao
embrulho-do-presente-fastify
```

## Status, etiqueta e conteúdo

```ts servidor.ts
import { createReadStream } from 'node:fs'
import { Readable } from 'node:stream'
import Fastify from 'fastify'

const app = Fastify()

app.post('/encomendas', async (request, reply) => {
  reply.code(201).header('location', '/encomendas/42')
  return { id: 42, situacao: 'na fila' }
})

app.get('/promo', async (request, reply) => reply.redirect('/produtos/sonho', 302))

app.get('/aviso', async (request, reply) => {
  reply.type('text/html; charset=utf-8')
  return '<h1>Fechado no feriado</h1>'
})

app.get('/codigo', async (request, reply) => {
  reply.type('text/plain; charset=utf-8')
  return createReadStream('servidor.ts')
})

app.get('/relatorio.csv', async (request, reply) => {
  reply
    .type('text/csv; charset=utf-8')
    .header('content-disposition', 'attachment; filename="vendas.csv"')
  return Readable.from(linhas())
})

async function* linhas() {
  yield 'dia,total\n'
  for (let dia = 1; dia <= 3; dia++) yield `${dia},${dia * 100}\n`
}

await app.listen({ port: 3000 })
```

```bash
curl -i -X POST http://localhost:3000/encomendas
```

```http
HTTP/1.1 201 Created
location: /encomendas/42
content-type: application/json; charset=utf-8
content-length: 30

{"id":42,"situacao":"na fila"}
```

Os métodos se encadeiam: `reply.code(201).header(…)`. O `reply.status` é outro nome para `reply.code`.

## O tipo sai do conteúdo

| Você devolve | O Fastify manda como |
| --- | --- |
| Objeto, lista, número | `application/json` |
| Texto | `text/plain` |
| `Buffer` ou *stream* | `application/octet-stream`, arquivo binário |
| Uma `Response` da web | O que ela trouxer |

Quando não é isso, diga com `reply.type`. Um HTML devolvido sem o tipo aparece como texto, com as tags à mostra.

## Mandar para outro lugar

```bash
curl -i http://localhost:3000/promo
```

```http
HTTP/1.1 302 Found
location: /produtos/sonho
```

Primeiro o endereço, depois o status. Na versão 4 era ao contrário. Use 302 ou 307 para desvio **temporário** e 301 ou 308 para **definitivo**, que o navegador guarda por muito tempo.

> [!nao] Redirecionar para onde o visitante mandar
>
> `reply.redirect(request.query.volta)` deixa alguém usar o seu site para levar pessoas a uma página falsa. Aceite só caminhos da sua lista.

## Conteúdo grande em pedaços

Um arquivo de 2 GB não cabe na memória de um servidor pequeno. Um [stream](/conceitos/streams) manda **em pedaços**, conforme a rede dá conta. É só devolver:

```bash
curl -i http://localhost:3000/relatorio.csv
```

```http
HTTP/1.1 200 OK
content-type: text/csv; charset=utf-8
content-disposition: attachment; filename="vendas.csv"
Transfer-Encoding: chunked

dia,total
1,100
2,200
3,300
```

As linhas foram criadas **durante** o envio. O `content-disposition` pede ao navegador que baixe em vez de abrir.

Um cuidado: se o stream falhar no meio, o status 200 já foi embora. O Fastify corta a conexão, e o cliente percebe que veio incompleto.

## Outros úteis

- **`reply.getHeader`**, **`hasHeader`** e **`removeHeader`** mexem na etiqueta antes do envio.
- **`reply.callNotFound()`** responde com a [página de não encontrado](/conceitos/erros-no-fastify).
- **`reply.elapsedTime`** diz há quantos milissegundos o pedido chegou.
- **`reply.sent`** conta se a resposta já saiu.
- **`reply.raw`** é a resposta crua do Node. Quem escreve nele pula o Fastify, e deve chamar `reply.hijack()` antes.

> [!atencao] 204 é sem corpo
>
> Para “deu certo e não há nada a dizer”, use `return reply.code(204).send()`. Um `return` vazio numa função `async` é outra história, contada em [async ou reply.send](/conceitos/async-ou-reply-send).
