> [!definicao]
>
> Os **hooks da aplicação** marcam momentos da vida do **servidor**, e não de um pedido: quando ficou pronto, quando começou a atender, quando vai fechar, quando ganhou uma rota nova.

> [!analogia] O acampamento
>
> Na chegada, antes de alguém dormir, confere-se se a barraca está firme. Com a noite armada, **acende-se a fogueira**. Na hora de ir embora, primeiro se avisa quem está no lago, depois se desmonta tudo e se **apaga o fogo**. Cada pessoa cuida do que trouxe. Quem levou o fogareiro é quem fecha o gás.

```animacao
acampamento-fastify
```

## Do começo ao fim

```ts vida.ts
import Fastify from 'fastify'

const app = Fastify()

app.addHook('onRoute', (rota) => console.log('rota nova:', rota.method, rota.url))
app.addHook('onReady', async () => console.log('onReady: conferir se está tudo de pé'))
app.addHook('onListen', async () => console.log('onListen: porta aberta'))
app.addHook('preClose', async () => console.log('preClose: avisar quem está conectado'))
app.addHook('onClose', async () => console.log('onClose: guardar tudo'))

app.get('/produtos', { exposeHeadRoute: false }, async () => ['sonho'])

await app.listen({ port: 0 })
await app.close()
```

```bash
node vida.ts
```

```text
rota nova: GET /produtos
onReady: conferir se está tudo de pé
onListen: porta aberta
preClose: avisar quem está conectado
onClose: guardar tudo
```

| Hook | Quando | Para |
| --- | --- | --- |
| `onRoute` | A cada rota registrada | Conferir ou completar rotas |
| `onRegister` | A cada espaço novo criado | Preparar algo por plugin |
| `onReady` | Plugins prontos, porta fechada | Testar o banco, aquecer um cache |
| `onListen` | Porta aberta | Avisar que está no ar |
| `preClose` | Começou a fechar, ainda atende os últimos | Encerrar conexões longas |
| `onClose` | Ninguém mais sendo atendido | Fechar o banco |

## onReady que falha segura a porta

Melhor não abrir do que abrir sem banco:

```ts sem-banco.ts
import Fastify from 'fastify'

const app = Fastify()

app.addHook('onReady', async () => {
  throw new Error('o banco não respondeu')
})

try {
  await app.listen({ port: 0 })
} catch (erro) {
  console.log('não abriu:', (erro as Error).message)
}
```

```bash
node sem-banco.ts
```

```text
não abriu: o banco não respondeu
```

O `onListen` é diferente. Nele a porta já está aberta, e um erro só vai para o diário. E ele **não roda** nos [testes](/conceitos/testes-no-fastify), que não abrem porta.

## Quem abre, fecha

O plugin que cria uma conexão é o mesmo que a encerra, no `onClose`:

```ts fechar.ts
import Fastify from 'fastify'
import fp from 'fastify-plugin'

const recurso = (nome: string) => fp(async (app) => {
  console.log('abre ', nome)
  app.addHook('onClose', async () => console.log('fecha', nome))
}, { name: nome })

const app = Fastify()
app.register(recurso('banco'))
app.register(recurso('fila, que usa o banco'))

await app.ready()
await app.close()
```

```bash
node fechar.ts
```

```text
abre  banco
abre  fila, que usa o banco
fecha fila, que usa o banco
fecha banco
```

O último a abrir é o primeiro a fechar. Faz sentido: a fila ainda precisa do banco enquanto se despede.

O [encerramento limpo](/conceitos/encerramento-limpo-no-fastify) explica quem chama o `app.close()` em produção.

## Vigiar as rotas

O `onRoute` recebe cada rota no momento do registro e pode **mudá-la**. Um uso valioso é impedir que alguém esqueça algo:

```ts vigia.ts
import Fastify from 'fastify'

const app = Fastify()

app.addHook('onRoute', (rota) => {
  if (!rota.schema?.response) {
    throw new Error(`${rota.method} ${rota.url} não descreve a resposta`)
  }
})

try {
  app.get('/clientes', async () => [{ senhaHash: '…' }])
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node vigia.ts
```

```text
GET /clientes não descreve a resposta
```

Agora ninguém publica uma rota sem [schema de resposta](/conceitos/serializacao-no-fastify). É uma regra do time que se cobra sozinha.

> [!nao] Registrar o vigia depois
>
> O `onRoute` só vê as rotas criadas **depois** dele. Ponha-o antes de todas. É diferente do `onRequest`, em que a ordem no arquivo não importa.

> [!atencao] Descartável de fábrica
>
> O `onClose` também aceita um objeto com `Symbol.asyncDispose`, o padrão novo do JavaScript para “sei me fechar sozinho”. Se o seu cliente de banco já tem esse método, basta `app.addHook('onClose', cliente)`.
