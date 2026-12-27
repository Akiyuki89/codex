> [!definicao]
>
> O **`definePageMeta`** é a **ficha da página**: com qual layout abrir, qual verificação fazer antes, se deve ficar guardada na memória. O Nuxt lê essa ficha **antes** de criar a página.

> [!analogia] A etiqueta da mala
>
> No aeroporto, ninguém abre a mala para saber o destino. A **etiqueta do lado de fora** diz: *Lisboa, frágil, prioridade*. A esteira lê e decide o caminho. O `definePageMeta` é a etiqueta. O conteúdo da mala só interessa depois.

```animacao
etiqueta-da-mala-nuxtjs
```

## Um exemplo completo

```vue app/pages/reservas/[id].vue
<script setup lang="ts">
definePageMeta({
  layout: 'painel',
  alias: '/r/:id',
  validate: (route) => /^\d+$/.test(String(route.params.id)),
  secao: 'Reservas',
})

const route = useRoute()
</script>

<template>
  <main>
    <p>{{ route.meta.secao }}: {{ route.params.id }}</p>
  </main>
</template>
```

```vue app/layouts/painel.vue
<template>
  <div>
    <slot />
  </div>
</template>
```

```vue app/app.vue
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

O `alias` abriu um segundo endereço para a mesma página. O `validate` recusou o que não é número:

```bash
curl -s http://localhost:3000/r/42 | grep -o '<main>.*</main>'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/reservas/xis
```

```text Resposta
<main><p>Reservas: 42</p></main>
404
```

## As opções mais usadas

| Opção | O que decide |
| --- | --- |
| `layout` | A [moldura](/conceitos/layouts-no-nuxt), ou `false` para nenhuma |
| `middleware` | As [verificações](/conceitos/middleware-de-rota-no-nuxt) antes de abrir |
| `validate` | Se o endereço faz sentido. Falso vira 404 |
| `alias` | Outros endereços para a mesma página |
| `redirect` | Manda para outra rota |
| `keepalive` | Guarda a página na memória ao sair, com o [KeepAlive](/conceitos/keepalive) |
| `pageTransition` | A [animação de troca](/conceitos/transicoes-no-nuxt) |
| `key` | Quando recriar a página |

## Suas próprias informações

A chave `secao` do exemplo foi inventada. Você pode pôr o que quiser e ler em `route.meta`, inclusive no layout. Para o TypeScript conhecer a chave, declare o tipo:

```ts app/types/pagina.d.ts
declare module '#app' {
  interface PageMeta {
    secao?: string
  }
}

export {}
```

## Por que não aceita `ref`

O `definePageMeta` parece uma função, mas é uma **macro**: uma instrução para o compilador. No build, o Nuxt **recorta** esse objeto e o leva para a lista de rotas, longe do componente. Tudo o que ele citar precisa existir lá fora:

```vue app/pages/errado.vue
<script setup lang="ts">
const titulo = ref('Quartos')

definePageMeta({
  titulo, // o ref ficou para trás no componente
})
</script>
```

Pode usar: textos, números, funções puras e coisas importadas. Não pode: `ref`, `computed` e dados buscados pela página.

## definePageMeta ou useSeoMeta?

O nome "meta" confunde muita gente:

| | `definePageMeta` | [`useSeoMeta`](/conceitos/meta-tags-no-nuxt) |
| --- | --- | --- |
| Para quem | O Nuxt | Buscadores e redes sociais |
| Aparece no HTML? | Não | Sim, no `<head>` |
| Aceita dados dinâmicos? | Não | Sim |

> [!nao] Título da aba com definePageMeta
>
> Escrever `title: 'Quartos'` ali **não muda** a aba do navegador. Use `useSeoMeta` ou `useHead`.

> [!atencao] Só em páginas
>
> Num componente comum, o `definePageMeta` não tem efeito. O Nuxt só procura a ficha nos arquivos de `app/pages`.
