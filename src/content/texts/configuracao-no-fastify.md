> [!definicao]
>
> **Configuração** é tudo o que muda entre a sua máquina e o servidor de verdade: porta, endereço do banco, segredos. Esses valores ficam em [variáveis de ambiente](/conceitos/variaveis-de-ambiente), e o **@fastify/env** confere se todos estão lá antes de abrir as portas.

> [!analogia] O checklist do piloto
>
> Antes de decolar, o piloto lê uma lista em voz alta: combustível, flaps, rádio. Faltou um item, **o avião não sai do chão**. Ninguém quer descobrir no ar que o rádio estava desligado. O servidor faz igual: lê a lista inteira na partida, e não no primeiro pedido da madrugada.

```animacao
checklist-do-piloto-fastify
```

## A lista, em forma de schema

```bash
npm install @fastify/env fastify-plugin typebox
```

```ts plugins/config.ts
import env from '@fastify/env'
import fp from 'fastify-plugin'
import { Type, type Static } from 'typebox'

const schema = Type.Object({
  PORT: Type.Integer({ default: 3000 }),
  LOG_LEVEL: Type.Enum(['debug', 'info', 'warn', 'error'], { default: 'info' }),
  DATABASE_URL: Type.String(),
  COOKIE_SECRET: Type.String({ minLength: 32 }),
})

declare module 'fastify' {
  interface FastifyInstance {
    config: Static<typeof schema>
  }
}

export default fp(async (app) => {
  await app.register(env, { schema })
}, { name: 'config' })
```

É o mesmo [TypeBox](/conceitos/typebox-no-fastify) das rotas: um schema só confere o valor e dá o tipo. O `fp` faz o `app.config` valer para o [servidor inteiro](/conceitos/fastify-plugin).

```ts servidor.ts
import Fastify from 'fastify'
import config from './plugins/config.ts'

const app = Fastify({ logger: true })
await app.register(config)

app.log.level = app.config.LOG_LEVEL
app.get('/', async () => 'Padaria aberta')

await app.listen({ port: app.config.PORT })
```

O `await` no `register` importa: sem ele, `app.config` ainda não existe na linha seguinte.

## Sem combustível, não decola

Sem nenhuma variável definida:

```bash
node servidor.ts
```

```text
Error: env must have required property 'DATABASE_URL', env must have required property 'COOKIE_SECRET'
```

O servidor não subiu, e a mensagem lista **tudo** o que falta de uma vez. Repare que a `PORT` não aparece: ela tem um valor padrão.

## Na sua máquina: o arquivo .env

```ini .env
DATABASE_URL=postgres://ana:troque-esta-senha@localhost:5432/padaria
COOKIE_SECRET=um-texto-longo-e-aleatorio-com-32-letras-ou-mais
```

O próprio Node lê o arquivo, sem pacote:

```bash
node --env-file=.env servidor.ts
```

```bash
curl http://localhost:3000
```

```text
Padaria aberta
```

Se a variável já existe no sistema, ela vence o arquivo. Assim, em produção, vale o que a hospedagem definiu.

Para criar um segredo de verdade:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

## O que vai para o git

| Arquivo | Vai? | Conteúdo |
| --- | --- | --- |
| `.env` | **Não** | Valores reais da sua máquina |
| `.env.example` | Sim | Só os nomes, com valores de mentira |

```properties .gitignore
.env
```

> [!nao] Segredo que já foi para o git
>
> Apagar o arquivo no próximo commit não resolve: o histórico guarda. Considere o segredo **vazado** e troque por outro.

## Um lugar só para ler

Não espalhe `process.env.ALGUMA_COISA` pelo código. Um nome digitado errado vira `undefined` em silêncio, e tudo ali é texto: `process.env.PORT` é `'3000'`, e não `3000`. Com `app.config`, o TypeScript aponta o erro de digitação e o número já chega como número.

> [!sim] Testes sem .env
>
> O plugin aceita a opção `data`, com os valores num objeto. Num teste, passe `data: { DATABASE_URL: '…' }` e não dependa do computador de ninguém.

> [!atencao] Não use NODE_ENV para tudo
>
> Um `if (NODE_ENV === 'production')` no meio da regra faz o código testado ser diferente do que roda. Prefira uma variável para cada decisão, como `LOG_LEVEL`, com o valor escolhido em cada ambiente.
