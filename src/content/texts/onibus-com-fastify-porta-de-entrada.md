> [!definicao]
>
> Um **schema** é a descrição do formato dos dados. O Fastify lê os schemas ao ligar e **compila** cada um: gera uma função que confere aquele formato e mais nada. Na hora do pedido, ele só chama a função pronta.

> [!analogia] A catraca
>
> A catraca do ônibus não lê o regulamento a cada passageiro. Ela já foi **montada** para uma pergunta só: “este cartão vale?”. Passa quem vale, em meio segundo. A regra foi pensada uma vez, na oficina, e não na hora do aperto.

```animacao
catraca-do-schema-fastify
```

## Os formatos

```ts src/http/schemas.ts
import { Type } from 'typebox'

const Instante = Type.Integer({ minimum: 0, maximum: 9e15, description: 'Milissegundos desde 1970' })
export const Codigo = Type.String({ pattern: '^[A-Z0-9-]{1,12}$' })

export const Leitura = Type.Object({
  instante: Instante,
  lat: Type.Number({ minimum: -90, maximum: 90 }),
  lon: Type.Number({ minimum: -180, maximum: 180 }),
  velocidade: Type.Number({ minimum: 0, maximum: 200 }),
})

export const Envio = Type.Object({
  onibus: Codigo,
  linha: Codigo,
  leituras: Type.Array(Leitura, { minItems: 1, maxItems: 100 }),
})

export const Recibo = Type.Object({ aceitas: Type.Integer(), descartadas: Type.Integer() })
export const Janela = Type.Object({ de: Instante, ate: Instante })
export const NoMapa = Type.Array(Type.Interface([Leitura], { onibus: Codigo }))
```

Cada limite responde a um abuso possível. `maxItems: 100` impede um envio com um milhão de leituras. O `pattern` mantém o código do ônibus curto e sem surpresa.

O **TypeBox** escreve JSON Schema e já entrega o tipo ao TypeScript. Dentro da rota, `request.body.leituras[0].lat` é um número, sem você declarar nada duas vezes.

## O plugin dos ônibus

```ts src/http/coleta.ts
import { createHash, timingSafeEqual } from 'node:crypto'
import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import type { Coletor } from '../aplicacao/coletor.ts'
import { Envio, Recibo } from './schemas.ts'

const resumo = (texto: string) => createHash('sha256').update(texto).digest()

/** A porta dos ônibus. O gancho abaixo vale só aqui dentro: quem olha o mapa não precisa de chave. */
export const coleta: FastifyPluginAsyncTypebox<{ coletor: Coletor; chave: string }> = async (app, { coletor, chave }) => {
  const esperada = resumo(chave)

  app.addHook('onRequest', async (request, reply) => {
    // Os resumos têm sempre o mesmo tamanho, e a comparação leva sempre o mesmo tempo.
    if (!timingSafeEqual(resumo(String(request.headers['x-chave'])), esperada)) return reply.code(401).send({ erro: 'Chave inválida' })
  })

  app.post('/posicoes', { bodyLimit: 16 * 1024, schema: { body: Envio, response: { 202: Recibo } } }, async (request, reply) => {
    const { onibus, linha, leituras } = request.body
    reply.code(202)
    return coletor.receber(onibus, linha, leituras)
  })
}
```

No Fastify, um plugin é um **quarto com porta**. O gancho `onRequest` criado lá dentro só vale lá dentro. É o [encapsulamento](/conceitos/encapsulamento-no-fastify) resolvendo segurança: não existe lista de “rotas livres” para alguém esquecer de atualizar.

O gancho roda **antes** de o corpo ser lido. Quem não tem a chave é dispensado sem gastar leitura nem validação.

## O que o schema de resposta faz

`Recibo` e `NoMapa` descrevem o que **sai**. A posição, na memória, tem o campo `linha`. O schema do mapa não fala dele, e por isso ele não aparece na resposta:

```bash
curl http://localhost:3000/linhas/8000-10/agora
```

```json
[{"instante":1798428241138,"lat":-23.5505,"lon":-46.6333,"velocidade":32,"onibus":"A-1042"}]
```

Se amanhã alguém guardar o nome do motorista junto da posição, ele também não vaza. Esse é o motivo para descrever a saída. **Velocidade não é**: na [medição da trilha](/conceitos/desempenho-no-fastify), o schema de resposta não acelerou nada no Node.js 26.

## O aplicativo

```ts src/http/app.ts
import Fastify, { type FastifyServerOptions } from 'fastify'
import { Lotado, type Coletor } from '../aplicacao/coletor.ts'
import type { Historico } from '../aplicacao/portas.ts'
import type { Frota } from '../dominio/frota.ts'
import { RegraQuebrada } from '../dominio/posicao.ts'
import type { AoVivo } from '../infra/ao-vivo.ts'
import { coleta } from './coleta.ts'
import { consulta } from './consulta.ts'

type Pecas = { coletor: Coletor; frota: Frota; historico: Historico; aoVivo: AoVivo; chave: string; logger?: FastifyServerOptions['logger'] }

export function criarApp({ coletor, frota, historico, aoVivo, chave, logger = false }: Pecas) {
  const app = Fastify({ logger })

  app.setErrorHandler<Error & { statusCode?: number }>((erro, request, reply) => {
    if (erro instanceof Lotado) {
      // Prazo sorteado: se todos voltassem no mesmo segundo, a sala encheria de novo.
      return reply.code(503).header('retry-after', 1 + Math.floor(Math.random() * 10)).send({ erro: erro.message })
    }
    const status = erro instanceof RegraQuebrada ? 400 : (erro.statusCode ?? 500)
    if (status >= 500) request.log.error(erro)
    return reply.code(status).send({ erro: status >= 500 ? 'Erro interno' : erro.message })
  })

  app.get('/saude', { logLevel: 'silent' }, async () => ({ ok: true, naSala: coletor.naSala }))
  app.register(coleta, { coletor, chave })
  app.register(consulta, { frota, historico, aoVivo })
  return app
}
```

Um pedido torto recebe uma explicação útil, sem você escrever a mensagem:

```json
{"erro":"body/leituras/0/lat must be >= -90"}
```

E repare no que **não** mudamos: o Fastify mantém a conexão aberta por 72 segundos sem uso. Um ônibus que envia a cada dez segundos aproveita sempre a mesma. Abrir uma conexão nova a cada posição custaria mais do que a posição.

> [!nao] Um schema para cada campo do mundo
>
> Validar dentro da rota, com vinte `if`, funciona e envelhece mal: a mensagem fica diferente em cada lugar, e o limite de tamanho sempre é esquecido. Descreva o formato uma vez e deixe a rota com uma linha.

> [!atencao] Uma chave para todos os aparelhos
>
> É o mínimo, e tem um problema: se um aparelho for roubado, é preciso trocar a chave da frota inteira. O passo seguinte é uma chave por ônibus, conferida contra o campo `onibus` do envio.
