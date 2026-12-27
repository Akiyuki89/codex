> [!definicao]
>
> O Nuxt 4 manteve quase tudo do 3 e trocou **valores padrão**: onde ficam as pastas, como os dados buscados são guardados e como os tipos são conferidos.

> [!analogia] A mesma casa, armários novos
>
> Você não se muda: os móveis são os seus. Mas a louça foi para outro armário e a gaveta agora fecha sozinha. Nos primeiros dias a mão vai ao lugar antigo. Quem recebe um **mapa do que mudou** se acostuma em uma tarde.

```animacao
armarios-novos-nuxtjs
```

## Vale para quem

Só para quem tem um projeto em Nuxt 3, ou segue um tutorial antigo. Se o seu projeto nasceu no 4, use este artigo como tradutor.

## O roteiro

1. Suba primeiro para o último Nuxt 3 e resolva os avisos.
2. Atualize os módulos para versões que aceitem o 4.
3. Instale o Nuxt 4 e rode o site **sem mexer nas pastas**.
4. Corrija a busca de dados.
5. Por último, mude as pastas.

```bash
npm install nuxt@^4.0.0
npx codemod@0.18.7 nuxt/4/migration-recipe
```

O segundo comando roda **codemods**, programas que reescrevem o código. Ele pergunta quais trocas aplicar. Confira cada uma no Git antes de aceitar.

## As pastas

```arvore
pousada/
├── app/  # novo
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── middleware/
│   ├── pages/
│   ├── plugins/
│   ├── utils/
│   ├── app.vue
│   └── error.vue
├── modules/
├── public/
├── server/
├── shared/  # novo
└── nuxt.config.ts
```

- Entra em `app` o que vira tela. Fica fora o que é do servidor, do build ou dos dois.
- O atalho `~` agora aponta para `app`. Para a raiz, use `~~`.
- Mover não é obrigatório: sem a pasta `app`, o Nuxt percebe a organização antiga e segue funcionando.

> [!sim] Não deixe pela metade
>
> Com `app/pages` criada e um `components` esquecido na raiz, os componentes de lá deixam de ser encontrados. Mova tudo de uma vez.

## A busca de dados

| Assunto | Nuxt 3 | Nuxt 4 |
|---|---|---|
| Antes de chegar | `null` | `undefined` |
| Reação da tela | a cada campo de `data` | só quando `data` é trocado |
| Mesma chave em dois lugares | cada um com o seu | o mesmo dado para os dois |
| Ao sair da página | dado continua na memória | dado é apagado quando ninguém mais usa |

A primeira linha quebra comparações com `null`:

```ts antes e depois
if (quarto.value === null) mostrarVazio()

if (!quarto.value) mostrarVazio()
```

A segunda é a que mais confunde: o código roda, o dado muda e a **tela fica parada**.

```vue app/pages/index.vue
<script setup lang="ts">
interface Quarto { nome: string, favorito: boolean }

const { data: quarto } = await useFetch<Quarto>('/api/quarto')

function mudarCampo() {
  if (quarto.value) quarto.value.favorito = true
}

function trocarTudo() {
  if (quarto.value) quarto.value = { ...quarto.value, favorito: true }
}
</script>

<template>
  <main>
    <p>{{ quarto?.nome }}: {{ quarto?.favorito ? 'favorito' : 'comum' }}</p>
    <button @click="mudarCampo">Mudar o campo</button>
    <button @click="trocarTudo">Trocar o objeto</button>
  </main>
</template>
```

```ts server/api/quarto.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  return { nome: 'Suíte Mar', favorito: false }
})
```

O primeiro botão não muda nada na tela. O segundo muda. Se trocar o objeto for difícil em algum caso, peça a reação profunda só ali, com `{ deep: true }`.

## Outras trocas

| Se você usava | Agora |
|---|---|
| `route.meta.name` | `route.name` |
| `generate: { routes, exclude }` no config | `nitro.prerender.routes` e `nitro.prerender.ignore` |
| `hid` ou `vmid` nas meta tags | apague, não são mais precisos |
| `window.__NUXT__` | `useNuxtApp().payload` |
| `dedupe: true` ao recarregar | `dedupe: 'cancel'` |
| `dedupe: false` ao recarregar | `dedupe: 'defer'` |

O nome interno de um componente também passou a incluir a pasta. Isso importa em `<KeepAlive include>` e em testes com `findComponent`.

## Os tipos separados

O Nuxt gera uma configuração do TypeScript para cada mundo: site, servidor, build e pasta compartilhada. Para aproveitar, o `tsconfig.json` da raiz fica assim:

```json tsconfig.json
{
  "files": [],
  "references": [
    { "path": "./.nuxt/tsconfig.app.json" },
    { "path": "./.nuxt/tsconfig.server.json" },
    { "path": "./.nuxt/tsconfig.shared.json" },
    { "path": "./.nuxt/tsconfig.node.json" }
  ]
}
```

O antigo, com `"extends": "./.nuxt/tsconfig.json"`, continua valendo. Com o novo, usar `window` em uma rota da API vira erro no editor, e não em produção.

> [!nao] Tutorial antigo
>
> Achou um texto com `pages` na raiz e `defineEventHandler` sem importar? É Nuxt 3. A ideia quase sempre serve; mude o lugar do arquivo e o jeito de importar.
