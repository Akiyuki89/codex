> [!definicao]
>
> Um **teste** roda uma parte do código e confere o resultado. No Nuxt há uma dificuldade: os componentes usam `useFetch`, `useState` e outras funções que só existem **dentro do Nuxt**. O pacote `@nuxt/test-utils` monta um Nuxt pequeno para isso.

> [!analogia] O simulador de voo
>
> Para treinar uma manobra, não é preciso um avião com passageiros. Mas também não basta uma cadeira na sala: é preciso o **painel com os botões**. O simulador tem o painel e finge o céu. Já para somar a carga do avião, basta papel e caneta.

```animacao
simulador-de-voo-nuxtjs
```

A base de testes está na [trilha de Vue](/conceitos/testes-no-vue). Aqui, só o que muda.

## Instalar

```bash
npm install -D @nuxt/test-utils vitest @vue/test-utils happy-dom
```

```ts vitest.config.ts
import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['test/unit/*.test.ts'], environment: 'node' } },
      await defineVitestProject({
        test: { name: 'nuxt', include: ['test/nuxt/*.test.ts'], environment: 'nuxt' },
      }),
    ],
  },
})
```

São dois grupos. A pasta decide onde cada teste roda:

| Pasta | Ambiente | Serve para |
|---|---|---|
| `test/unit` | Node puro | Contas, formatos, validação |
| `test/nuxt` | Nuxt em miniatura | Componentes, composables, páginas |

## Uma função

```ts app/utils/total.ts
export function total(noites: number, diaria: number) {
  const bruto = noites * diaria
  return noites >= 7 ? bruto * 0.9 : bruto
}
```

```ts test/unit/total.test.ts
import { describe, expect, it } from 'vitest'
import { total } from '../../app/utils/total'

describe('total', () => {
  it('multiplica noites pela diária', () => {
    expect(total(2, 400)).toBe(800)
  })

  it('dá 10% de desconto a partir de 7 noites', () => {
    expect(total(7, 100)).toBe(630)
  })
})
```

Aqui o `import` é escrito, porque no Node não há auto-imports.

## Um componente que busca dados

```vue app/components/ListaDeQuartos.vue
<script setup lang="ts">
const { data: quartos } = await useFetch<{ id: string, nome: string }[]>('/api/quartos')
const escolhido = useState<string | undefined>('quarto', () => undefined)
</script>

<template>
  <ul>
    <li v-for="q in quartos" :key="q.id">
      <button @click="escolhido = q.nome">{{ q.nome }}</button>
    </li>
  </ul>
  <p>Escolhido: {{ escolhido ?? 'nenhum' }}</p>
</template>
```

```ts test/nuxt/ListaDeQuartos.test.ts
import { expect, it } from 'vitest'
import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { ListaDeQuartos } from '#components'

registerEndpoint('/api/quartos', () => [
  { id: 'mar', nome: 'Suíte Mar' },
  { id: 'serra', nome: 'Chalé Serra' },
])

it('lista os quartos e guarda a escolha', async () => {
  const tela = await mountSuspended(ListaDeQuartos)
  expect(tela.findAll('li')).toHaveLength(2)

  await tela.findAll('button')[1]!.trigger('click')
  expect(tela.text()).toContain('Escolhido: Chalé Serra')
})
```

> [!sim] mountSuspended
>
> Monta o componente e espera o `await` do `setup`. O `mount` comum devolveria uma tela vazia.

> [!sim] registerEndpoint
>
> Responde no lugar da API. O teste não depende de servidor nem de banco.

## Trocar uma função do Nuxt

Às vezes é preciso fingir outra coisa, como uma pessoa logada:

```ts test/nuxt/saudacao.test.ts
import { expect, it } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { SaudacaoInicial } from '#components'

mockNuxtImport('useNomeDoHospede', () => () => 'Ana')

it('cumprimenta pelo nome', async () => {
  const tela = await mountSuspended(SaudacaoInicial)
  expect(tela.text()).toBe('Olá, Ana')
})
```

```ts app/composables/useNomeDoHospede.ts
export const useNomeDoHospede = () => useCookie('nome').value ?? 'visitante'
```

```vue app/components/SaudacaoInicial.vue
<template>
  <p>Olá, {{ useNomeDoHospede() }}</p>
</template>
```

## Rodar

```bash
npx vitest run
```

```text Resumo da saída
 Test Files  3 passed (3)
      Tests  4 passed (4)
```

`npx vitest` sem `run` fica ligado e repete a cada arquivo salvo. `npx vitest --project unit` roda só o grupo rápido.

## O que testar primeiro

> [!sim] Regras
>
> Desconto, datas, permissões. São fáceis de testar e caras de errar.

> [!sim] O que já quebrou
>
> Todo defeito corrigido ganha um teste.

> [!nao] O próprio Nuxt
>
> Não teste se `NuxtLink` navega. Isso já é testado por quem o faz.

> [!atencao] O ambiente nuxt demora a ligar
>
> São alguns segundos no começo. Por isso vale manter as regras em funções puras, no grupo `unit`. O caminho inteiro da pessoa fica para os testes [de ponta a ponta](/conceitos/testes-de-ponta-a-ponta-no-nuxt).
