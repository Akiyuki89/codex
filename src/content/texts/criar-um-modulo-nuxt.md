> [!definicao]
>
> Você não precisa publicar nada para ter um módulo. Um arquivo em **`modules/`**, na raiz do projeto, já é um. Ele roda na montagem e pode acrescentar componentes, rotas e configurações.

> [!analogia] A receita que prepara a mesa
>
> Um garçom experiente escreve um cartão: "para jantar de gala, ponha toalha branca, duas taças e o arranjo". Quem seguir o cartão tem a mesa igual, **em qualquer salão**. O cartão não é o jantar. É a preparação dele.

```animacao
cartao-de-preparo-nuxtjs
```

## Um módulo de avisos

Ele acrescenta um componente, um composable e uma rota de API, com opções:

```ts modules/avisos/index.ts
import {
  addComponent, addImports, addServerHandler, createResolver, defineNuxtModule,
} from 'nuxt/kit'

export interface ModuleOptions {
  texto: string
}

export default defineNuxtModule<ModuleOptions>({
  meta: { name: 'avisos', configKey: 'avisos' },
  defaults: { texto: 'Sem avisos' },
  setup(opcoes, nuxt) {
    const { resolve } = createResolver(import.meta.url)

    nuxt.options.runtimeConfig.public.avisoTexto = opcoes.texto

    addComponent({ name: 'FaixaDeAviso', filePath: resolve('./runtime/app/FaixaDeAviso.vue') })
    addImports({ name: 'useAviso', from: resolve('./runtime/app/useAviso') })
    addServerHandler({ route: '/api/_aviso', handler: resolve('./runtime/server/aviso.get') })
  },
})
```

```ts modules/avisos/runtime/app/useAviso.ts
import { useRuntimeConfig } from '#imports'

export function useAviso() {
  return useRuntimeConfig().public.avisoTexto as string
}
```

```vue modules/avisos/runtime/app/FaixaDeAviso.vue
<script setup lang="ts">
import { useAviso } from './useAviso'

const texto = useAviso()
</script>

<template>
  <p role="note">{{ texto }}</p>
</template>
```

```ts modules/avisos/runtime/server/aviso.get.ts
import { defineHandler, useRuntimeConfig } from 'nuxt/server'

export default defineHandler(() => ({ texto: useRuntimeConfig().public.avisoTexto }))
```

## Usar

Não é preciso listar em `modules`. Basta a opção:

```ts nuxt.config.ts
export default defineNuxtConfig({
  avisos: { texto: 'Piscina fechada na terça' },
})
```

```vue app/app.vue
<template>
  <FaixaDeAviso />
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<p[^>]*>[^<]*</p>'
curl -s -w '\n' http://localhost:3000/api/_aviso
```

```text Resposta
<p role="note">Piscina fechada na terça</p>
{"texto":"Piscina fechada na terça"}
```

## As partes

> [!sim] meta.configKey
>
> O nome da chave no `nuxt.config`.

> [!sim] defaults
>
> Valores usados quando a pessoa não diz nada.

> [!sim] setup
>
> Roda uma vez, na montagem. Recebe as opções já juntas com os padrões e o próprio Nuxt.

> [!sim] createResolver
>
> Transforma `./runtime/...` em caminho completo. Sem ele, o caminho seria procurado no projeto de quem usa.

## Dois tempos

É a confusão mais comum. O `index.ts` roda **no seu computador, no build**. O que está em `runtime/` roda **no site**.

| | `index.ts` | `runtime/` |
|---|---|---|
| Quando | Na montagem | Com o site no ar |
| Pode usar `ref`, `useFetch` | Não | Sim |
| Importa de | `nuxt/kit` | `#imports`, `nuxt/server` |

## Outras ferramentas do Kit

| Função | Acrescenta |
|---|---|
| `addPlugin` | Um plugin do Nuxt |
| `addServerPlugin` | Um plugin do Nitro |
| `extendPages` | Páginas que não estão em `app/pages` |
| `addTemplate` | Um arquivo gerado na hora |
| `nuxt.hook('build:done', …)` | Uma ação em um momento da montagem |

## Publicar no npm

Quando dois projetos precisam do mesmo módulo, vale virar pacote:

```bash
npm create nuxt -- -t module meu-modulo
```

O modelo já traz testes, um projeto de teste chamado `playground` e o comando de publicação.

> [!atencao] Comece local
>
> Escreva em `modules/`, use por algumas semanas e só então publique. A maior parte dos módulos nunca precisa sair do projeto.
