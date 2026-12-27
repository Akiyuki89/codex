> [!definicao]
>
> Uma **rota** liga um **método HTTP** e um **endereço** a uma **função**, chamada de *handler*. Quando chega um pedido com aquele par, a função roda.

> [!analogia] O elevador do prédio
>
> Cada botão leva a **um** andar. Apertar o 3 nunca abre a porta no 5, e um botão que não existe não leva a lugar nenhum. O painel é montado antes de o prédio abrir, e tanto faz se o eletricista ligou primeiro o 5 ou o 3. As rotas do Fastify são esse painel.

```animacao
botoes-do-elevador-fastify
```

## Os atalhos

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

const produtos = [
  { id: 1, nome: 'Pão francês' },
  { id: 2, nome: 'Sonho' },
]

app.get('/produtos', async () => produtos)

app.post<{ Body: { nome: string } }>('/produtos', async (request, reply) => {
  const novo = { id: produtos.length + 1, nome: request.body.nome }
  produtos.push(novo)
  reply.code(201)
  return novo
})

app.delete('/produtos', async (request, reply) => {
  produtos.length = 0
  return reply.code(204).send()
})

await app.listen({ port: 3000 })
```

O endereço é o mesmo nas três. O que muda é a intenção:

| Método | Para | Atalho |
| --- | --- | --- |
| `GET` | Ler | `app.get` |
| `POST` | Criar ou mandar fazer | `app.post` |
| `PUT` | Trocar por inteiro | `app.put` |
| `PATCH` | Mudar uma parte | `app.patch` |
| `DELETE` | Apagar | `app.delete` |
| `OPTIONS` | Perguntar o que é permitido | `app.options` |

O [HTTP](/conceitos/http) explica cada um com calma. O `app.all` atende todos de uma vez.

```bash
curl -X POST http://localhost:3000/produtos \
  -H 'content-type: application/json' \
  -d '{"nome":"Bolo de fubá"}'
```

```json
{"id":3,"nome":"Bolo de fubá"}
```

## A forma completa

Os atalhos são açúcar para o `app.route`. Os dois registram a mesma coisa:

```ts
app.route({
  method: 'GET',
  url: '/produtos',
  handler: async () => produtos,
})
```

O `route` aceita uma lista em `method`, como `['PUT', 'PATCH']`. E é nele que se vê bem que a rota tem **opções**. No atalho, elas vão no meio:

```ts
app.get('/produtos', { schema, onRequest: exigirLogin }, async () => produtos)
```

| Opção | O que faz |
| --- | --- |
| `schema` | [Confere a entrada e monta a saída](/conceitos/json-schema-no-fastify) |
| `onRequest`, `preHandler`… | [Hooks](/conceitos/hooks-do-fastify) só desta rota |
| `bodyLimit` | [Tamanho máximo do corpo](/conceitos/corpo-da-requisicao-no-fastify) |
| `handlerTimeout` | [Tempo máximo](/conceitos/tempo-limite-no-fastify) para responder |
| `constraints` | [Condições extras](/conceitos/restricoes-de-rota-no-fastify) para a rota valer |
| `config` | Um espaço livre para os seus plugins lerem |

## O HEAD vem de brinde

Para cada `GET`, o Fastify cria também um `HEAD`: os mesmos cabeçalhos, sem o corpo. Serve para perguntar “existe? que tamanho tem?” sem baixar nada.

```bash
curl --head http://localhost:3000/produtos
```

```http
HTTP/1.1 200 OK
content-type: application/json; charset=utf-8
content-length: 89
```

## A ordem não importa

Em alguns frameworks, vence a **primeira** rota escrita que combine. No Fastify, não: ele monta uma árvore de endereços, e a rota **mais específica** vence, esteja onde estiver. Um texto fixo, como `/produtos/novidades`, sempre ganha de um [parâmetro](/conceitos/parametros-de-rota-no-fastify), como `/produtos/:id`.

E duas iguais? O servidor nem liga:

```ts repetida.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/produtos', async () => 'primeira')
app.get('/produtos', async () => 'segunda')
```

```bash
node repetida.ts
```

```text
FastifyError [Error]: Method 'GET' already declared for route '/produtos'
  code: 'FST_ERR_DUPLICATED_ROUTE',
```

É melhor descobrir na partida do que ter uma rota que nunca responde.

> [!nao] Barra no fim é outro endereço
>
> `/produtos` e `/produtos/` são rotas diferentes. Se as duas devem funcionar, crie o servidor com `Fastify({ routerOptions: { ignoreTrailingSlash: true } })`.

> [!atencao] Um método novo
>
> O Fastify 5 também aceita `QUERY`, com o atalho `app.query`. Ele lê dados, como o `GET`, mas leva a pergunta **no corpo**, útil para buscas compridas. Confira antes se o cliente e os intermediários do caminho já o conhecem.
