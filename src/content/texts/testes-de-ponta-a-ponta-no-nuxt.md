> [!definicao]
>
> Um teste **de ponta a ponta** (*end-to-end*, e2e) usa o site como uma pessoa usaria: abre a página, digita, clica e confere o que apareceu. Nada é fingido.

> [!analogia] O ensaio geral
>
> Os atores já sabem o texto, e a luz já foi testada. No **ensaio geral**, tudo roda junto, com figurino e plateia vazia. É ali que se descobre que a porta do cenário abre para o lado errado. Faz-se um, e não cinquenta.

```animacao
ensaio-geral-nuxtjs
```

## Só a API, sem navegador

```ts server/api/reservas.post.ts
import { createError, defineHandler, readBody, setResponseStatus } from 'nuxt/server'

export default defineHandler(async (event) => {
  const { nome } = await readBody<{ nome?: string }>(event)
  if (!nome) throw createError({ status: 400, message: 'Informe o nome' })
  setResponseStatus(event, 201)
  return { nome }
})
```

```ts vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { include: ['test/e2e/*.test.ts'], environment: 'node' },
})
```

```ts test/e2e/reservas.test.ts
import { describe, expect, it } from 'vitest'
import { fetch, setup } from '@nuxt/test-utils/e2e'

describe('API de reservas', async () => {
  await setup() // constrói o site e liga em uma porta livre

  const enviar = (corpo: object) => fetch('/api/reservas', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
  })

  it('cria uma reserva', async () => {
    expect((await enviar({ nome: 'Ana' })).status).toBe(201)
  })

  it('recusa sem nome', async () => {
    expect((await enviar({})).status).toBe(400)
  })
})
```

```bash
npx vitest run
```

```text Resumo da saída
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

## O caminho inteiro, com o Playwright

```bash
npm install -D @playwright/test @nuxt/test-utils
npx playwright install chromium
```

```vue app/pages/index.vue
<script setup lang="ts">
const nome = ref('')
const pronto = ref(false)

async function reservar() {
  await $fetch('/api/reservas', { method: 'POST', body: { nome: nome.value } })
  pronto.value = true
}
</script>

<template>
  <main>
    <h1>Reservar</h1>
    <form @submit.prevent="reservar">
      <label>Nome <input v-model="nome"></label>
      <button>Enviar</button>
    </form>
    <p v-if="pronto" role="status">Reserva de {{ nome }} feita</p>
  </main>
</template>
```

```ts playwright.config.ts
import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'
import type { ConfigOptions } from '@nuxt/test-utils/playwright'

export default defineConfig<ConfigOptions>({
  testDir: './test/navegador',
  use: {
    nuxt: { rootDir: fileURLToPath(new URL('.', import.meta.url)) },
  },
})
```

```ts test/navegador/reserva.spec.ts
import { expect, test } from '@nuxt/test-utils/playwright'

test('a pessoa faz uma reserva', async ({ page, goto }) => {
  await goto('/', { waitUntil: 'hydration' })
  await page.getByLabel('Nome').fill('Ana')
  await page.getByRole('button', { name: 'Enviar' }).click()
  await expect(page.getByText('Reserva de Ana feita')).toBeVisible()
})
```

```bash
npx playwright test
```

```text Resumo da saída
  1 passed
```

> [!sim] waitUntil: 'hydration'
>
> A página aparece antes de responder a cliques. Um robô é rápido demais: ele clicaria no botão ainda "morto". Essa opção espera o Vue [assumir a página](/conceitos/hidratacao-no-nuxt).

> [!sim] getByRole e getByLabel
>
> Procuram como uma pessoa procura, pelo nome visível. O teste não quebra se uma classe CSS mudar.

## Testar um site que já está no ar

Em vez de construir, aponte para um endereço:

```ts Contra o ambiente de teste
await setup({ host: 'https://teste.ventosul.example' })
```

## Na integração contínua

O teste roda a cada envio de código. O essencial, no GitHub Actions:

```yaml .github/workflows/testes.yml
on: [push]
jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npx nuxt typecheck
      - run: npx vitest run
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
```

## Quantos escrever

Cada teste destes leva segundos, e não milésimos. Escolha **os três ou quatro caminhos que dão prejuízo se quebrarem**: reservar, entrar, pagar. O resto fica nos [testes menores](/conceitos/testes-no-nuxt).

> [!nao] Teste que falha às vezes
>
> Quase sempre é pressa: clicou antes de hidratar ou esperou um tempo fixo. Troque `waitForTimeout(2000)` por esperar o texto aparecer, como o `toBeVisible` faz.
