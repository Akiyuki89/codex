> [!definicao]
>
> O **request** é o primeiro parâmetro da sua função. Ele representa **um pedido**: o que foi pedido, por quem, com quais dados.

> [!analogia] A comanda do garçom
>
> A comanda traz a **mesa**, os **pratos** e as **observações**: “sem cebola”. O cozinheiro não vai até o salão. Ele lê o papel, e tudo de que precisa está ali. Cada mesa tem a sua comanda, com um número, e ninguém mistura duas.

```animacao
comanda-do-garcom-fastify
```

## O que tem dentro

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.post('/produtos/:id/fotos', async (request) => {
  return {
    id: request.id,
    method: request.method,
    url: request.url,
    rota: request.routeOptions.url,
    params: request.params,
    query: request.query,
    body: request.body,
    agente: request.headers['user-agent'],
    ip: request.ip,
    hostname: request.hostname,
    port: request.port,
    protocol: request.protocol,
  }
})

await app.listen({ port: 3000 })
```

```bash
curl -X POST 'http://localhost:3000/produtos/7/fotos?tamanho=g' \
  -H 'Content-Type: application/json' \
  -H 'User-Agent: celular-da-ana' \
  -d '{"legenda":"Saiu do forno"}'
```

```json
{
  "id": "req-1",
  "method": "POST",
  "url": "/produtos/7/fotos?tamanho=g",
  "rota": "/produtos/:id/fotos",
  "params": {
    "id": "7"
  },
  "query": {
    "tamanho": "g"
  },
  "body": {
    "legenda": "Saiu do forno"
  },
  "agente": "celular-da-ana",
  "ip": "127.0.0.1",
  "hostname": "localhost",
  "port": 3000,
  "protocol": "http"
}
```

## Os mais usados

| Propriedade | Guarda |
| --- | --- |
| `body` | O [corpo](/conceitos/corpo-da-requisicao-no-fastify), já convertido de JSON |
| `params` e `query` | As partes [variáveis do endereço](/conceitos/parametros-de-rota-no-fastify) |
| `headers` | Os cabeçalhos |
| `id` | O número do pedido, que aparece no diário |
| `log` | O [diário](/conceitos/logs-no-fastify) já marcado com esse número |
| `ip` | De onde veio |
| `routeOptions` | A rota que combinou, com o `config` dela |
| `signal` | Um aviso de que a pessoa [desistiu ou o tempo acabou](/conceitos/tempo-limite-no-fastify) |
| `server` | A instância do Fastify |
| `raw` | O pedido original do Node |

## Cabeçalhos em minúsculas

O cliente mandou `User-Agent`, e o código leu `user-agent`. O Node guarda todos os nomes em minúsculas, porque no HTTP maiúscula não faz diferença ali. `request.headers['User-Agent']` daria `undefined`.

## url não é a rota

O `request.url` é o endereço **como foi escrito** pelo visitante, com `?`, números e códigos. Já o `routeOptions.url` é a rota **como você escreveu**: `/produtos/:id/fotos`.

A diferença vira problema em segurança. O endereço `/%61dmin` cai na rota `/admin`, mas o texto de `request.url` não é igual a `/admin`:

```ts porta.ts
import Fastify from 'fastify'

const app = Fastify()

app.addHook('onRequest', async (request, reply) => {
  if (request.url === '/admin') return reply.code(403).send('proibido')
})
app.get('/admin', async () => 'painel secreto')

console.log((await app.inject('/admin')).body)
console.log((await app.inject('/%61dmin')).body)
```

```bash
node porta.ts
```

```text
proibido
painel secreto
```

> [!nao] Proteger comparando o texto da url
>
> Há sempre outro jeito de escrever o mesmo endereço. Compare `request.routeOptions.url` ou, melhor, ponha a proteção [no grupo de rotas](/conceitos/encapsulamento-no-fastify).

## Guardar algo no request

É comum um passo anterior descobrir **quem** está pedindo e deixar isso no `request` para a rota ler. O Fastify pede que você **declare** esse espaço antes, com um [decorator](/conceitos/decorators-do-fastify):

```ts
app.decorateRequest('usuario', null)
```

> [!sim] Confira antes de confiar
>
> Corpo, cabeçalhos, endereço e até o IP são escritos por quem está do outro lado. Passe tudo pelo [schema](/conceitos/validacao-no-fastify).

> [!atencao] O IP atrás de um proxy
>
> Se há um [proxy](/conceitos/proxy-reverso-no-fastify) na frente, `request.ip` mostra o IP **dele**, igual para todo mundo. A opção `trustProxy` corrige isso, e ligada sem cuidado deixa qualquer um inventar o próprio IP.
