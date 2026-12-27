> [!definicao]
>
> Um **plugin** é uma **função** que recebe a instância do Fastify e **acrescenta** algo a ela: rotas, uma conexão, uma regra. Você o liga com `app.register`. No Fastify, quase tudo é plugin, inclusive o seu próprio código.

> [!analogia] Os vagões do trem
>
> A locomotiva anda sozinha, mas não leva quase nada. Você **engata** vagões: o de passageiros, o restaurante, o de carga. Todos usam o **mesmo engate**, então a ordem e a quantidade são escolha sua. Precisou de mais um? Engata. Não usa mais o restaurante? Desengata, e o resto segue viagem.

```animacao
vagoes-do-trem-fastify
```

## A forma de um plugin

```ts cardapio.ts
import type { FastifyInstance } from 'fastify'

type Opcoes = { saudacao: string }

export default async function cardapio(app: FastifyInstance, opcoes: Opcoes) {
  app.get('/cardapio', async () => ({
    mensagem: opcoes.saudacao,
    itens: ['pão francês', 'sonho'],
  }))
}
```

```ts servidor.ts
import Fastify from 'fastify'
import cardapio from './cardapio.ts'

const app = Fastify()

app.register(cardapio, { saudacao: 'Bom dia!' })

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/cardapio
```

```json
{"mensagem":"Bom dia!","itens":["pão francês","sonho"]}
```

O primeiro parâmetro é a instância. O segundo traz as **opções** que você passou no `register`. Duas chaves o próprio Fastify lê: [`prefix`](/conceitos/prefixos-de-rota-no-fastify) e `logLevel`.

## Plugins prontos

O projeto mantém dezenas deles, com o nome começando em `@fastify/`. O engate é o mesmo:

```ts
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'

app.register(helmet)
app.register(cors, { origin: 'https://padaria.example' })
```

| Preciso de | Pacote |
| --- | --- |
| Conferir a [configuração](/conceitos/configuracao-no-fastify) | `@fastify/env` |
| [Cookies e sessão](/conceitos/cookies-e-sessoes-no-fastify) | `@fastify/cookie`, `@fastify/session` |
| [Receber arquivos](/conceitos/upload-no-fastify) | `@fastify/multipart` |
| [Limitar pedidos](/conceitos/limite-de-requisicoes-no-fastify) | `@fastify/rate-limit` |
| [Documentação](/conceitos/openapi-no-fastify) | `@fastify/swagger` |

A lista completa está na [cola de plugins](/conceitos/cheat-sheet-de-plugins-do-fastify).

## O plugin pode demorar

Uma conexão com banco leva tempo. Com `async`, o Fastify **espera** o plugin terminar antes de abrir a porta:

```ts espera.ts
import { setTimeout as dormir } from 'node:timers/promises'
import Fastify from 'fastify'

const app = Fastify()

app.register(async function estoque() {
  console.log('1. conectando ao estoque')
  await dormir(200)
  console.log('2. conectado')
})

console.log('0. registrei')
await app.ready()
console.log('3. pronto para abrir')
```

```bash
node espera.ts
```

```text
0. registrei
1. conectando ao estoque
2. conectado
3. pronto para abrir
```

Repare no `0`. O `register` só **agenda**. Quem faz os plugins rodarem é o `ready` ou o `listen`. A [ordem de carregamento](/conceitos/ordem-de-carregamento-no-fastify) conta essa história inteira.

## Dois estilos, um por vez

Você vai encontrar plugins com `done`, o estilo anterior ao `async`:

```ts
function antigo(app: FastifyInstance, opcoes: object, done: () => void) {
  app.get('/antigo', async () => 'funciona')
  done()
}
```

Os dois valem. O que não vale é misturar:

```ts misturado.ts
import Fastify from 'fastify'

const app = Fastify()

app.register(async function misturado(app: unknown, opcoes: unknown, done: () => void) {
  done()
})

try {
  await app.ready()
} catch (erro) {
  console.log((erro as Error).message)
}
```

```bash
node misturado.ts
```

```text
The misturado plugin being registered mixes async and callback styles. Async plugin should not mix async and callback style.
```

## Por que tudo é plugin

- **Cada assunto num arquivo.** O de encomendas não precisa saber do de login.
- **Dá para testar um pedaço.** Um teste registra só o plugin que interessa.
- **Um não estraga o outro.** Cada plugin ganha um espaço próprio, o [encapsulamento](/conceitos/encapsulamento-no-fastify), que é a ideia mais importante do Fastify.

> [!nao] Usar antes de estar pronto
>
> Logo depois do `register`, na linha de baixo, o plugin ainda não rodou. Se você precisa do que ele traz ali mesmo, escreva `await app.register(…)`.

> [!atencao] Middleware do Express não entra aqui
>
> O Fastify não aceita `app.use`. Os plugins `@fastify/middie` e `@fastify/express` criam essa ponte, úteis durante uma [migração](/conceitos/migrar-do-express-para-fastify). Para código novo, prefira o plugin nativo.
