> [!definicao]
>
> **Validar** é conferir se os dados que chegaram têm o formato esperado **antes** de usá-los. No Fastify, o schema da rota faz isso. Pedido fora do formato recebe a resposta 400, e a sua função nem é chamada.

> [!analogia] A régua da montanha-russa
>
> Na entrada há uma placa: “**altura mínima, 1,40 m**”. O funcionário mede ali, antes do carrinho. Ninguém descobre no meio do *looping* que a trava não fecha. E a régua é igual para todos, faça sol ou fila.

```animacao
regua-da-montanha-russa-fastify
```

## Três entradas conferidas

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.get('/produtos', {
  schema: {
    querystring: {
      type: 'object',
      properties: {
        pagina: { type: 'integer', minimum: 1, default: 1 },
        limite: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
        ordem: { enum: ['nome', 'preco'], default: 'nome' },
      },
    },
  },
}, async (request) => request.query)

app.post('/lojas/:loja/encomendas', {
  schema: {
    params: {
      type: 'object',
      properties: { loja: { type: 'integer' } },
    },
    headers: {
      type: 'object',
      required: ['x-cliente'],
      properties: { 'x-cliente': { type: 'string', minLength: 1 } },
    },
    body: {
      type: 'object',
      required: ['itens', 'retirada'],
      additionalProperties: false,
      properties: {
        retirada: { type: 'string', format: 'date' },
        itens: {
          type: 'array',
          minItems: 1,
          maxItems: 30,
          items: {
            type: 'object',
            required: ['produto', 'quantidade'],
            properties: {
              produto: { type: 'integer' },
              quantidade: { type: 'integer', minimum: 1, maximum: 200 },
            },
          },
        },
      },
    },
  },
}, async (request, reply) => reply.code(201).send(request.body))

await app.listen({ port: 3000 })
```

## Texto vira número

```bash
curl 'http://localhost:3000/produtos?pagina=3'
```

```json
{"pagina":3,"limite":20,"ordem":"nome"}
```

Veio `3`, sem aspas, embora o endereço seja texto. E `limite` e `ordem` ganharam o valor de `default`. A função recebe tudo pronto.

## O que não passa

```bash
curl 'http://localhost:3000/produtos?limite=5000'
```

```json
{"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"querystring/limite must be <= 50"}
```

```bash
curl -X POST http://localhost:3000/lojas/1/encomendas \
  -H 'content-type: application/json' -H 'x-cliente: ana' \
  -d '{"retirada":"2026-12-31","itens":[{"produto":1,"quantidade":0}]}'
```

```json
{"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"body/itens/0/quantidade must be >= 1"}
```

A mensagem aponta o caminho: no corpo, em `itens`, posição `0`, campo `quantidade`. Ela serve bem a quem programa. Para mostrar a uma pessoa, [traduza a mensagem](/conceitos/mensagens-de-validacao-no-fastify).

E quando tudo está certo:

```bash
curl -X POST http://localhost:3000/lojas/1/encomendas \
  -H 'content-type: application/json' -H 'x-cliente: ana' \
  -d '{"retirada":"2026-12-31","itens":[{"produto":1,"quantidade":2}],"desconto":100}'
```

```json
{"retirada":"2026-12-31","itens":[{"produto":1,"quantidade":2}]}
```

O campo `desconto`, inventado pelo visitante, sumiu. É o efeito de `additionalProperties: false`, que no Fastify **remove** o que sobra em vez de recusar. O [Ajv](/conceitos/ajv-no-fastify), a peça que faz a conferência, permite mudar isso.

## A ordem

**Antes da sua função**

```fluxo
O endereço encontra a rota
O corpo é lido e vira objeto
params é conferido
body é conferido
querystring é conferida
headers é conferido
A sua função roda
```

No primeiro erro, para tudo. Por padrão, a resposta traz **um** problema por vez.

## Formato não é regra de negócio

O schema sabe que `quantidade` é um inteiro até 200. Ele **não** sabe se há farinha para tanto. São duas perguntas:

| Pergunta | Quem responde | Status comum |
| --- | --- | --- |
| Está bem escrito? | O schema | 400 |
| Faz sentido agora? | O seu código | 404, 409, 422 |

> [!nao] Banco dentro do schema
>
> Existem validações que consultam o banco. Evite na entrada: um visitante qualquer dispararia consultas antes mesmo de se identificar. Deixe para a função ou para um [preHandler](/conceitos/hooks-do-fastify).

> [!sim] Ponha teto em tudo
>
> `maxLength` nos textos, `maxItems` nas listas, `maximum` nos números. Sem teto, `limite=9999999` é um pedido válido, e o seu banco é quem paga.

> [!atencao] Só o que está no schema é conferido
>
> Uma rota com `schema: { params }` não olha o corpo. E um corpo que não é JSON, como um formulário, precisa de [um leitor próprio](/conceitos/corpo-da-requisicao-no-fastify) antes de chegar aqui.
