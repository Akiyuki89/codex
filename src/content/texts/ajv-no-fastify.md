> [!definicao]
>
> O **Ajv** é a biblioteca que lê o JSON Schema e o transforma em uma **função de conferência**. O Fastify já a traz configurada para também **arrumar** os dados: converter tipos, preencher o que falta e tirar o que sobra.

> [!analogia] O secretário caprichoso
>
> Você entrega a ficha preenchida às pressas. O secretário não devolve por bobagem: passa o “dez” para **10**, escreve “Brasil” no país que ficou **em branco** e tira o **panfleto** que veio grampeado. Só recusa o que não tem conserto. É uma ajuda, desde que você saiba que ele mexe na ficha.

```animacao
secretario-caprichoso-fastify
```

## O que ele arruma

```ts arruma.ts
import Fastify from 'fastify'

const app = Fastify()

const body = {
  type: 'object',
  additionalProperties: false,
  properties: {
    nome: { type: 'string' },
    centavos: { type: 'integer' },
    ativo: { type: 'boolean', default: true },
    tags: { type: 'array', items: { type: 'string' } },
  },
}
app.post('/produtos', { schema: { body } }, async (request) => request.body)

const envio = { nome: 10, centavos: '650', tags: 'doce', dono: 'eu' }
const resposta = await app.inject({ method: 'POST', url: '/produtos', payload: envio })

console.log(envio)
console.log(resposta.json())
```

```bash
node arruma.ts
```

```text
{ nome: 10, centavos: '650', tags: 'doce', dono: 'eu' }
{ nome: '10', centavos: 650, tags: [ 'doce' ], ativo: true }
```

| Opção | Valor no Fastify | Efeito que você viu |
| --- | --- | --- |
| `coerceTypes` | `'array'` | `'650'` virou número, e `'doce'` virou lista |
| `useDefaults` | `true` | `ativo` apareceu |
| `removeAdditional` | `true` | `dono` sumiu |
| `allErrors` | `false` | Para no primeiro erro |

O `removeAdditional` só age onde o schema diz `additionalProperties: false`. Sem isso, o campo extra **passa** e chega à sua função.

## As surpresas da conversão

Converter é ótimo na query string, em que tudo é texto. No corpo em JSON, em que os tipos já existem, pode esconder erro:

```ts surpresas.ts
import Fastify from 'fastify'

const app = Fastify()

const campo = (schema: object) => ({ type: 'object', properties: { valor: schema } })

app.post('/texto', { schema: { body: campo({ type: 'string' }) } }, async (r) => r.body)
app.post('/numero', { schema: { body: campo({ type: 'number' }) } }, async (r) => r.body)

async function testar(url: string, valor: unknown) {
  const r = await app.inject({ method: 'POST', url, payload: { valor } })
  console.log(url, JSON.stringify(valor), '->', JSON.stringify(r.json().valor))
}

await testar('/texto', null)
await testar('/texto', 12)
await testar('/numero', null)
await testar('/numero', true)
```

```bash
node surpresas.ts
```

```text
/texto null -> ""
/texto 12 -> "12"
/numero null -> 0
/numero true -> 1
```

Um preço `null`, que queria dizer “não sei”, virou **zero**. Se isso for um risco no seu caso, desligue a conversão.

## Mudar os ajustes

As opções vão na criação do servidor e valem para todas as rotas:

```ts
const app = Fastify({
  ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
})
```

Agora ele recusa em vez de arrumar. Mas a query string também perde a conversão, e `?pagina=3` passa a falhar. Para ter **as duas coisas**, use um validador para cada parte:

```ts por-parte.ts
import { Ajv, type Options } from 'ajv'
import addFormats from 'ajv-formats'
import Fastify from 'fastify'

function criar(opcoes: Options) {
  const ajv = new Ajv({ useDefaults: true, ...opcoes })
  addFormats.default(ajv)
  return ajv
}

const rigoroso = criar({ coerceTypes: false })
const flexivel = criar({ coerceTypes: 'array' })

const app = Fastify()

app.setValidatorCompiler(({ schema, httpPart }) => {
  return (httpPart === 'body' ? rigoroso : flexivel).compile(schema)
})
```

```bash
node por-parte.ts
```

Instale `ajv` e `ajv-formats` no projeto para isso. Um aviso: com um validador próprio, os [schemas compartilhados](/conceitos/schemas-compartilhados-no-fastify) registrados no Fastify não chegam a ele, e você precisa cadastrá-los também com `ajv.addSchema`.

## Formatos seus

O `onCreate` entrega a instância do Ajv para você ensinar algo novo:

```ts formato.ts
import Fastify from 'fastify'

const app = Fastify({
  ajv: { onCreate: (ajv) => { ajv.addFormat('cep', /^\d{5}-\d{3}$/) } },
})

const params = { type: 'object', properties: { cep: { type: 'string', format: 'cep' } } }
app.get('/frete/:cep', { schema: { params } }, async (request) => request.params)

console.log((await app.inject('/frete/13010-000')).body)
console.log((await app.inject('/frete/13010')).json().message)
```

```bash
node formato.ts
```

```text
{"cep":"13010-000"}
params/cep must match format "cep"
```

> [!nao] allErrors para todo mundo
>
> Com `allErrors: true`, o Ajv não para no primeiro problema. Um visitante mal-intencionado pode mandar uma lista gigante, toda errada, para fazer o servidor suar. Se precisar, combine com `maxItems` e `maxLength`.

> [!atencao] Data com fuso
>
> Os formatos `date-time` e `time` exigem o fuso no fim, como `2026-02-20T10:00:00Z`. Sem ele, dá erro. Para aceitar sem fuso, use `iso-date-time` e `iso-time`.
