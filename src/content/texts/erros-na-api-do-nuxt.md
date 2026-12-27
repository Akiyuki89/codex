> [!definicao]
>
> Quando algo dá errado, a rota deve responder com um **status** que explique o problema. `throw createError({ status: 404 })` interrompe a função e manda essa resposta. Erros que ninguém previu viram **500**.

> [!analogia] O recado do balcão
>
> "Esse quarto não existe" (404), "o senhor precisa se identificar" (401), "essa ala é só para funcionários" (403). O hóspede sabe o que fazer. Se o sistema cair, o recado é "tivemos um problema, tente mais tarde". Ninguém lê para ele a tela de erro, com a senha do banco no meio.

```animacao
recado-do-balcao-nuxtjs
```

## Responder com um erro

```ts server/api/quartos/[id].get.ts
import { createError, defineHandler, getRouterParam } from 'nuxt/server'

const quartos: Record<string, { nome: string }> = { mar: { nome: 'Suíte Mar' } }

export default defineHandler((event) => {
  const quarto = quartos[getRouterParam(event, 'id') ?? '']
  if (!quarto) {
    throw createError({
      status: 404,
      statusText: 'Not Found',
      message: 'Quarto não encontrado',
      data: { sugestao: 'mar' },
    })
  }
  return quarto
})
```

```bash
curl -s http://localhost:3000/api/quartos/lua
```

```text Resposta (trecho)
"message": "Quarto não encontrado"
"sugestao": "mar"
```

| Campo | Para quem |
|---|---|
| `status` | O programa: decide o que fazer |
| `message` | A pessoa: o que aconteceu |
| `data` | O programa: detalhes, como os campos inválidos |
| `statusText` | O texto curto do HTTP. Use só letras sem acento |

## Qual status usar

| Status | Quando |
|---|---|
| 400 | Os dados vieram errados |
| 401 | A pessoa não entrou na conta |
| 403 | Entrou, mas não pode fazer isso |
| 404 | Não existe |
| 409 | Conflito: o quarto já foi reservado |
| 422 | A forma está certa, mas a regra não deixa |
| 429 | Pedidos demais |
| 500 | Problema nosso |
| 502, 503 | Outro serviço falhou ou está fora |

## O erro que ninguém previu

```ts server/api/quebrado.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  throw new Error('senha do banco errada em 10.0.0.5')
})
```

```bash
curl -s http://localhost:3000/api/quebrado | grep -c 'senha do banco'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/quebrado
```

```text Resposta
0
500
```

Em produção, a mensagem fica só no terminal do servidor. Quem chamou recebe um texto genérico. Em desenvolvimento, você vê tudo.

> [!nao] createError mostra a mensagem
>
> O que você escreve em `message` e `data` **vai para o navegador**. Não coloque ali o erro original do banco. Para guardar a causa no registro do servidor, use `cause`.

## Traduzir a falha de outro serviço

```ts server/api/clima.get.ts
import { createError, defineHandler } from 'nuxt/server'

export default defineHandler(async () => {
  try {
    return await $fetch('http://127.0.0.1:9/clima', { timeout: 2000, retry: 0 })
  } catch (causa) {
    throw createError({ status: 502, statusText: 'Bad Gateway', message: 'O clima está fora do ar', cause: causa })
  }
})
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/clima
```

```text Resposta
502
```

Sem o `try`, um serviço de terceiros fora do ar pareceria um defeito seu.

## Do outro lado, no componente

```vue app/pages/index.vue
<script setup lang="ts">
import type { FetchError } from 'ofetch'

const aviso = ref('')

async function ver() {
  try {
    await $fetch('/api/quartos/lua')
  } catch (e) {
    const erro = e as FetchError<{ message: string }>
    aviso.value = erro.status === 404
      ? erro.data?.message ?? 'Não encontrado'
      : 'Algo deu errado. Tente de novo.'
  }
}
</script>

<template>
  <button @click="ver">Ver quarto</button>
  <p role="status">{{ aviso }}</p>
</template>
```

Com `useFetch` não há `try`: o erro chega em [`error`](/conceitos/estados-da-busca-no-nuxt).

> [!atencao] JSON ou página
>
> Para `/api` e para quem pede JSON, o Nuxt responde JSON. Para uma pessoa que abriu uma página, ele mostra a [página de erro](/conceitos/pagina-de-erro-no-nuxt).
