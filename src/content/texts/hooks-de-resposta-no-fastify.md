> [!definicao]
>
> Os **hooks da resposta** rodam **depois** da sua função. Eles recebem o que ela devolveu e podem embrulhar, ajustar ou só observar antes e depois do envio.

> [!analogia] O jornal antes da banca
>
> O repórter entrega o texto. O **editor** ainda muda o título e o parágrafo. O **diagramador** recebe a página fechada e só põe o selo no canto. Impresso o jornal, alguém **conta** quantos exemplares saíram, e não adianta mais pedir correção. Cada um mexe no que cabe à sua hora.

```animacao
jornal-antes-da-banca-fastify
```

## Os três momentos

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.addHook('preSerialization', async (request, reply, dados) => {
  if (reply.statusCode >= 400) return dados
  return { dados, geradoPor: 'padaria' }
})

app.addHook('onSend', async (request, reply, texto) => {
  reply.header('x-tempo-ms', reply.elapsedTime.toFixed(0))
  return texto
})

app.addHook('onResponse', async (request, reply) => {
  console.log(request.method, request.routeOptions.url, reply.statusCode)
})

app.get('/produtos/:id', async () => ({ nome: 'Sonho' }))
app.get('/aviso', async () => 'Fechado no feriado')

await app.listen({ port: 3000 })
```

```bash
curl -i http://localhost:3000/produtos/7
curl http://localhost:3000/aviso
```

```http
HTTP/1.1 200 OK
content-type: application/json; charset=utf-8
x-tempo-ms: 1
content-length: 48

{"dados":{"nome":"Sonho"},"geradoPor":"padaria"}
Fechado no feriado
```

O objeto ganhou a embalagem `dados`. O aviso, que é **texto**, passou reto: o `preSerialization` só roda para o que ainda vai virar JSON.

No terminal do servidor, o `onResponse` anotou:

```text
GET /produtos/:id 200
GET /aviso 200
```

Ele mostra a **rota**, `/produtos/:id`, e não o endereço com o 7. Para contar visitas, é o que se quer: uma linha por rota, e não mil.

| Hook | Recebe | Pode mudar |
| --- | --- | --- |
| `preSerialization` | O objeto | Os dados, o status e os cabeçalhos |
| `onSend` | Texto, `Buffer` ou stream | O conteúdo final e os cabeçalhos |
| `onResponse` | Nada, já foi enviado | Nada: só observa |
| `onError` | O erro | Cabeçalhos |

## Sempre devolva

Os dois primeiros **trocam** o conteúdo pelo que você devolve. Se um hook `async` não devolve nada, o conteúdo segue como estava. Mesmo assim, escreva o `return texto`: quem lê entende que ali se pode mexer.

> [!nao] replace em tudo
>
> No `onSend`, o conteúdo pode ser um `Buffer` ou um stream, e não texto. `texto.replace(…)` quebra no primeiro download. Confira com `typeof texto === 'string'`.

## Schema e embalagem

Se a rota tem [schema de resposta](/conceitos/serializacao-no-fastify), ele descreve o que **sai** do `preSerialization`. Com a embalagem acima, o schema precisa falar de `dados` e `geradoPor`, ou os campos somem.

Por isso muita gente prefere não embalar: o status e os cabeçalhos já dizem quase tudo o que a embalagem diria.

## Anotar um erro

```ts erro.ts
import Fastify from 'fastify'

const app = Fastify()

app.addHook('onError', async (request, reply, erro) => {
  console.log('avisar a equipe:', erro.message)
})

app.get('/forno', async () => { throw new Error('forno apagou') })

console.log((await app.inject('/forno')).statusCode)
```

```bash
node erro.ts
```

```text
avisar a equipe: forno apagou
500
```

O `onError` é o lugar de avisar um serviço de monitoramento. Para **mudar a resposta** de erro, use o [setErrorHandler](/conceitos/formato-de-erro-no-fastify).

## Outros dois

- **`onRequestAbort`** roda quando a pessoa fecha a página antes da resposta. Dá para cancelar um trabalho caro, embora a detecção não seja garantida.
- **`onTimeout`** roda quando a conexão estoura o `connectionTimeout`. Para um prazo por rota, veja o [tempo limite](/conceitos/tempo-limite-no-fastify).

> [!sim] Trabalho demorado depois da resposta
>
> Mandar um e-mail no `onResponse` não atrasa ninguém. Mas, se o processo cair, o e-mail se perde. O que não pode sumir vai para uma [fila](/conceitos/filas-no-node).

> [!atencao] Um erro no onResponse
>
> A resposta já saiu, então não há como avisar o visitante. O erro vai só para o [diário](/conceitos/logs-no-fastify). Sem o logger ligado, ele some.
