> [!definicao]
>
> **`fetch`** busca dados de um endereço. O que volta é **texto**, e `response.json()` o transforma em um objeto do tipo **`any`**. Nenhum compilador sabe o que um servidor vai responder. Os tipos só valem depois de uma **conferência**.

> [!analogia] A encomenda que vem de fora
>
> O pedido dizia "10 vasos". Chegou uma caixa. O Téo pode **colar a etiqueta** "10 vasos" sem abrir e torcer. Ou pode **abrir na doca**, contar e só então colar. Lá dentro do galpão, todo mundo vai confiar naquela etiqueta. Por isso a conferência é **na entrada**.

```animacao
conferir-na-doca-ts
```

## O any entra pela porta da frente

Os exemplos usam um servidor pequeno, no endereço guardado em `BASE`. Ele conhece três caixas, e duas delas têm problema.

```ts palpite.ts
interface Caixa {
  codigo: string
  peso: number
}

const resposta = await fetch(`${BASE}/caixas/B2`)
const caixa: Caixa = await resposta.json()

console.log(caixa.peso.toFixed(1))

export {}
```

O resultado:

```text saída
TypeError: caixa.peso.toFixed is not a function
```

O peso veio como texto, `"nove"`. A anotação `: Caixa` foi aceita porque `any` cabe em tudo.

## Três coisas podem dar errado

| Falha | O que o `fetch` faz |
| --- | --- |
| Sem rede, endereço errado | Lança um erro |
| O servidor responde 404 ou 500 | **Não** lança: `resposta.ok` é `false` |
| O corpo não é o que você esperava | Não percebe |

Uma função que trata as três:

```ts buscar.ts
import { z } from 'zod'

const Caixa = z.object({ codigo: z.string(), peso: z.number() })

type Busca<T> = { ok: true; dados: T } | { ok: false; motivo: string }

async function buscar<T>(caminho: string, esquema: z.ZodType<T>): Promise<Busca<T>> {
  try {
    const resposta = await fetch(BASE + caminho)
    if (!resposta.ok) return { ok: false, motivo: `o servidor respondeu ${resposta.status}` }

    const corpo: unknown = await resposta.json()
    const lido = esquema.safeParse(corpo)
    if (!lido.success) return { ok: false, motivo: z.prettifyError(lido.error) }

    return { ok: true, dados: lido.data }
  } catch (erro) {
    return { ok: false, motivo: erro instanceof Error ? erro.name : 'falhou' }
  }
}

for (const codigo of ['A1', 'B2', 'C3', 'Z9']) {
  const busca = await buscar(`/caixas/${codigo}`, Caixa)
  console.log(codigo, busca.ok ? busca.dados.peso + 1 : busca.motivo)
}
```

O resultado:

```text saída
A1 5
B2 ✖ Invalid input: expected number, received string
  → at peso
C3 SyntaxError
Z9 o servidor respondeu 404
```

Cada caixa contou uma história: a boa, a de tipo errado, a que nem era JSON e a que não existe. Repare em `const corpo: unknown`: uma palavra que impede usar o dado antes da hora.

## JSON.parse

Vale o mesmo. Devolve `any`, e a saída é guardar em `unknown`:

```ts texto.ts
const lido: unknown = JSON.parse('{"peso":4}')

console.log(lido.peso)
```

O resultado:

```text saída
texto.ts:3:13 - error TS18046: 'lido' is of type 'unknown'.

3 console.log(lido.peso)
              ~~~~
```

Também é onde se perde informação: uma `Date` vira texto ao passar por JSON, e **não volta** a ser data sozinha. O tipo recebido é `string`.

## Enviar

O corpo de um pedido é texto. `JSON.stringify` aceita qualquer coisa, e por isso o tipo precisa ser escrito **antes**:

```ts enviar.ts
interface NovaCaixa {
  codigo: string
  peso: number
}

function enviar(caixa: NovaCaixa) {
  return fetch(`${BASE}/caixas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(caixa),
  })
}

enviar({ codigo: 'A1', pesso: 4 })
```

O resultado:

```text saída
enviar.ts:14:24 - error TS2561: Object literal may only specify known properties, but 'pesso' does not exist in type 'NovaCaixa'. Did you mean to write 'peso'?

14 enviar({ codigo: 'A1', pesso: 4 })
                          ~~~~~
```

## Dos dois lados

Se você também escreve o servidor, dá para **compartilhar o esquema** em um pacote comum. Se não, muitos serviços publicam uma descrição OpenAPI, e ferramentas como a `openapi-typescript` geram os tipos a partir dela. Os tipos gerados ainda são uma promessa: o servidor pode descumprir.

> [!atencao] Um as na resposta é uma etiqueta sem abrir a caixa
>
> `(await resposta.json()) as Caixa` e `fetchJson<Caixa>(...)` têm o mesmo defeito. Se decidir confiar, que seja em um lugar só e por escolha.
