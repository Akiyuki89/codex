> [!definicao]
>
> **Encapsulamento** é a regra de que tudo o que um plugin acrescenta vale **só para ele e para os plugins registrados dentro dele**. Os de fora e os vizinhos não veem nada.

> [!analogia] Os quartos da casa
>
> O que está na **sala** todos usam: a TV, o sofá. O que está no **quarto da Bia** é dela: o abajur, a regra de tirar o sapato. O João, no quarto ao lado, não vê o abajur e pode entrar de tênis no dele. Quem está no quarto continua podendo usar a sala. Quem está na sala não usa o abajur.

```animacao
quartos-da-casa-fastify
```

## Ver acontecer

```ts casa.ts
import Fastify from 'fastify'

const app = Fastify()

app.decorate('tv', 'a TV da sala')

app.register(async function quartoDaBia(bia) {
  bia.decorate('abajur', 'o abajur da Bia')

  bia.get('/bia', async () => ({
    tv: bia.hasDecorator('tv'),
    abajur: bia.hasDecorator('abajur'),
  }))
})

app.register(async function quartoDoJoao(joao) {
  joao.get('/joao', async () => ({
    tv: joao.hasDecorator('tv'),
    abajur: joao.hasDecorator('abajur'),
  }))
})

app.get('/sala', async () => ({
  tv: app.hasDecorator('tv'),
  abajur: app.hasDecorator('abajur'),
}))

for (const url of ['/bia', '/joao', '/sala']) {
  console.log(url, (await app.inject(url)).body)
}
```

```bash
node casa.ts
```

```text
/bia {"tv":true,"abajur":true}
/joao {"tv":true,"abajur":false}
/sala {"tv":true,"abajur":false}
```

O `decorate` pendura algo na instância, e tem [artigo próprio](/conceitos/decorators-do-fastify). O importante aqui: `bia` e `joao` **não são** o mesmo objeto que `app`. São filhos dele.

```ramos
app (a sala)
bia: vê a TV e o abajur
joao: vê só a TV
```

## Para que serve: proteger um grupo

Este é o uso que mais aparece. A parte de administração exige uma chave, e a loja, não:

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify()

app.register(async function loja(app) {
  app.get('/produtos', async () => ['pão francês'])
})

app.register(async function administracao(app) {
  const chave = process.env.CHAVE
  if (!chave) throw new Error('Defina a variável CHAVE')

  app.addHook('onRequest', async (request, reply) => {
    if (request.headers['x-chave'] !== chave) {
      return reply.code(401).send({ erro: 'chave inválida' })
    }
  })

  app.get('/vendas', async () => ({ total: 1250 }))
  app.get('/custos', async () => ({ total: 430 }))
}, { prefix: '/admin' })

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos
curl http://localhost:3000/admin/vendas
curl -H 'x-chave: k7' http://localhost:3000/admin/vendas
```

```json
["pão francês"]
{"erro":"chave inválida"}
{"total":1250}
```

O [hook](/conceitos/hooks-do-fastify) é um código que roda antes das rotas. Como ele nasceu dentro de `administracao`, vale **só** ali. Uma rota nova nesse grupo já nasce protegida, sem ninguém precisar lembrar.

> [!sim] Desenhe pelos espaços
>
> Pense em quem precisa de quê. O que é de todos vai na raiz. O que é de um grupo vai dentro dele. O desenho das pastas segue junto.

## O que obedece à regra

| Registrado no plugin | Vale para |
| --- | --- |
| `decorate`, `decorateRequest`, `decorateReply` | Ele e os de dentro |
| `addHook` | As rotas dele e dos de dentro |
| `addSchema` | Ele e os de dentro |
| `setErrorHandler` | Os erros dali |
| `addContentTypeParser` | Os corpos dali |

As **rotas** são a exceção: elas respondem ao mundo todo, estejam onde estiverem.

## Quando você quer dividir

A conexão com o banco precisa ser vista por todos, mas mora num plugin. Aí se **abre a porta** do quarto, com o [`fastify-plugin`](/conceitos/fastify-plugin).

> [!nao] “Está undefined e eu juro que registrei”
>
> É a dúvida número um de quem começa. O plugin do banco foi registrado, e as rotas não o veem, porque ele ficou trancado no próprio quarto. A resposta quase sempre é o `fastify-plugin`.

> [!atencao] Cuidado com o nome repetido
>
> Nos exemplos, o parâmetro dentro do plugin também se chama `app`. É de propósito: assim você não usa **sem querer** o de fora. Se der outro nome, uma linha com `app.addHook` lá dentro registra o hook na casa toda.
