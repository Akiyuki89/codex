> [!definicao]
>
> Uma API costuma responder mais do que a tela mostra. Tudo o que o `useFetch` recebe vai embutido no HTML, dentro do [payload](/conceitos/payload-do-nuxt). As opções **`pick`** e **`transform`** cortam o excesso **antes** disso.

> [!analogia] A feira e a sacola
>
> Você compra a couve com raiz, terra e folhas amassadas. Antes de guardar, **limpa na pia** e leva para a geladeira só o que vai comer. A feira vendeu a couve inteira, mas a geladeira não precisa da terra.

```animacao
couve-na-pia-nuxtjs
```

## Uma resposta gorda

```ts server/api/quarto.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({
  nome: 'Suíte Mar',
  preco: 420,
  descricao: 'Texto longo. '.repeat(200),
  historicoDePrecos: Array.from({ length: 200 }, (_, i) => 300 + i),
}))
```

## pick: escolher campos

```vue app/pages/magra.vue
<script setup lang="ts">
const { data } = await useFetch('/api/quarto', { pick: ['nome', 'preco'] })
</script>

<template>
  <p>{{ data?.nome }}: R$ {{ data?.preco }}</p>
</template>
```

Para comparar, a mesma página sem o corte:

```vue app/pages/gorda.vue
<script setup lang="ts">
const { data } = await useFetch('/api/quarto')
</script>

<template>
  <p>{{ data?.nome }}: R$ {{ data?.preco }}</p>
</template>
```

```bash
curl -s http://localhost:3000/gorda | grep -c 'Texto longo'
curl -s http://localhost:3000/magra | grep -c 'Texto longo'
```

```text Resposta
1
0
```

O TypeScript acompanha: com `pick`, `data.value.descricao` vira erro de tipo.

## transform: moldar

`pick` só funciona em um objeto. Para uma lista, ou para calcular algo, escreva uma função:

```ts server/api/quartos.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => [
  { id: 1, nome: 'Suíte Mar', preco_centavos: 42000, fotos: ['a.jpg', 'b.jpg'] },
  { id: 2, nome: 'Chalé Serra', preco_centavos: 31000, fotos: ['c.jpg'] },
])
```

```vue app/pages/index.vue
<script setup lang="ts">
const { data: quartos } = await useFetch('/api/quartos', {
  default: () => [],
  transform: (lista) => lista.map((q) => ({
    id: q.id,
    nome: q.nome,
    preco: q.preco_centavos / 100,
  })),
})
</script>

<template>
  <p v-for="q in quartos" :key="q.id">{{ q.nome }}: R$ {{ q.preco }}</p>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>Suíte Mar: R$ 420</p>
<p>Chalé Serra: R$ 310</p>
```

| Opção | O que faz |
|---|---|
| `pick` | Mantém os campos listados |
| `transform` | Recebe a resposta e devolve o que você quiser |
| `default` | Valor de `data` enquanto não há resposta. Com `[]`, dá para usar sem `?.` |

## O que não acontece

> [!atencao] O pedido não encolhe
>
> A API manda tudo, e o corte é feito depois. Entre o seu servidor e a API trafega a resposta inteira. Se a API for sua, melhor ela já responder só o necessário.

> [!nao] Não é cofre
>
> Se o componente roda no navegador (em um clique para outra página, por exemplo), a resposta completa chega à aba Rede. Para esconder um campo, corte na [rota do servidor](/conceitos/rotas-de-api-no-nuxt).

## Datas

A resposta de uma rota é JSON, e JSON não tem data: chega um texto. O `transform` é um bom lugar para converter:

```ts Texto vira Date
transform: (r) => ({ ...r, entrada: new Date(r.entrada) })
```

O payload do Nuxt sabe carregar `Date`, `Map` e `Set`, então a conversão sobrevive à viagem até o navegador.
