> [!definicao]
>
> Uma **rota dinâmica** é uma página cujo endereço tem uma **parte variável**. Você põe essa parte entre colchetes no nome do arquivo: `app/pages/quartos/[slug].vue` atende `/quartos/mar`, `/quartos/serra` e todos os outros.

> [!analogia] O crachá em branco
>
> Numa feira, imprimem mil crachás iguais, com um espaço: **Nome: ______**. O modelo é um só, e cada pessoa escreve o seu. O arquivo `[slug].vue` é o modelo do crachá. O endereço traz o nome que preenche o espaço.

```animacao
cracha-em-branco-nuxtjs
```

## Ler o parâmetro

```vue app/pages/quartos/[slug].vue
<script setup lang="ts">
const route = useRoute()

const quartos: Record<string, string> = {
  mar: 'Suíte Mar',
  serra: 'Chalé Serra',
}

const nome = quartos[String(route.params.slug)]

if (!nome) {
  throw createError({ status: 404, statusText: 'Quarto nao encontrado' })
}
</script>

<template>
  <main>
    <h1>{{ nome }}</h1>
  </main>
</template>
```

- **`useRoute()`** devolve o endereço atual.
- **`route.params.slug`** é o trecho variável. O nome `slug` vem do arquivo.
- **`createError`** com status 404 mostra a [página de erro](/conceitos/pagina-de-erro-no-nuxt). O `statusText` só aceita caracteres sem acento.

```bash
curl -s http://localhost:3000/quartos/mar | grep -o '<h1>.*</h1>'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/quartos/caverna
```

```text Resposta
<h1>Suíte Mar</h1>
404
```

Sem essa conferência, `/quartos/caverna` responderia 200 com uma página vazia, e o buscador guardaria endereços que não existem.

## Os formatos

| Arquivo | Atende | `params` |
| --- | --- | --- |
| `[slug].vue` | `/mar` | `{ slug: 'mar' }` |
| `[cidade]/[slug].vue` | `/torres/mar` | `{ cidade: 'torres', slug: 'mar' }` |
| `quarto-[numero].vue` | `/quarto-12` | `{ numero: '12' }` |
| `[[idioma]]/sobre.vue` | `/sobre` e `/en/sobre` | `idioma` pode faltar |
| `[...caminho].vue` | `/a/b/c` | `{ caminho: ['a', 'b', 'c'] }` |

O último é a rota **curinga**. Ela atende o que nenhuma outra página atendeu, e o parâmetro vem como **lista**:

```vue app/pages/guia/[...caminho].vue
<script setup lang="ts">
const route = useRoute()
const partes = computed(() => [route.params.caminho ?? []].flat())
</script>

<template>
  <main>
    <p>{{ partes.join(' > ') }}</p>
  </main>
</template>
```

```bash
curl -s http://localhost:3000/guia/praias/norte | grep -o '<main>.*</main>'
```

```html Resposta
<main><p>praias &gt; norte</p></main>
```

## Aceitar só o formato certo

Quando o parâmetro tem de ser número, recuse o resto **antes** de abrir a página:

```vue app/pages/reservas/[id].vue
<script setup lang="ts">
definePageMeta({
  validate: (route) => /^\d+$/.test(String(route.params.id)),
})

const route = useRoute()
</script>

<template>
  <main>
    <p>Reserva {{ route.params.id }}</p>
  </main>
</template>
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/reservas/42
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/reservas/abc
```

```text Resposta
200
404
```

## Um erro comum

> [!nao] Tratar o parâmetro como número
>
> Tudo que vem do endereço é **texto**. `route.params.id === 42` é sempre falso. Converta com `Number(route.params.id)`.

> [!atencao] A rota fixa ganha
>
> Se existem `quartos/promocoes.vue` e `quartos/[slug].vue`, o endereço `/quartos/promocoes` abre a primeira. Lembre disso ao criar slugs: um quarto chamado "promocoes" nunca apareceria.
