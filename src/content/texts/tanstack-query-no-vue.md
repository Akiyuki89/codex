> [!definicao]
>
> O **TanStack Query** cuida de dados que **moram no servidor**. Ele guarda uma cópia com **nome e validade**, evita buscas repetidas e atualiza quando a cópia envelhece.

> [!analogia] O leite na geladeira
>
> Você não vai à padaria a cada café: há leite na **geladeira**, com **data**. Está bom? Usa. Passou da data? Aqui a analogia ganha um truque: ele serve o que tem e **manda buscar** outro. Se alguém avisa “estragou”, a troca é imediata. O TanStack Query é a geladeira com as etiquetas.

```animacao
leite-na-geladeira-vuejs
```

## Instalar

```bash
npm install @tanstack/vue-query
```

```ts main.ts
import { createApp } from 'vue'
import { VueQueryPlugin } from '@tanstack/vue-query'
import CatalogoDaLoja from './CatalogoDaLoja.vue'

createApp(CatalogoDaLoja).use(VueQueryPlugin).mount('#app')
```

## Consultar

```vue CatalogoDaLoja.vue
<script setup lang="ts">
import { ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { buscarPlantas } from './api'

const luz = ref('sol')

const { data, isPending, isError, refetch } = useQuery({
  queryKey: ['plantas', luz],
  queryFn: () => buscarPlantas(luz.value),
  staleTime: 60_000,
})
</script>

<template>
  <button @click="luz = luz === 'sol' ? 'sombra' : 'sol'">Luz: {{ luz }}</button>

  <p v-if="isPending" role="status">Carregando…</p>
  <p v-else-if="isError" role="alert">Falhou. <button @click="refetch()">De novo</button></p>
  <ul v-else>
    <li v-for="planta in data" :key="planta.id">{{ planta.nome }}</li>
  </ul>
</template>
```

- **`queryKey`** é a etiqueta. `['plantas', luz]` cria uma cópia para o sol e outra para a sombra.
- Passe o **ref** na chave, e não `luz.value`. É assim que a biblioteca percebe a mudança e busca de novo.
- **`staleTime`** é a validade: por um minuto, a cópia conta como fresca.

Troque de “sol” para “sombra” e volte: a lista de sol aparece **na hora**, sem espera.

## Salvar e avisar

```ts useNovaPlanta.ts
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { criarPlanta } from './api'

export function useNovaPlanta() {
  const cliente = useQueryClient()

  return useMutation({
    mutationFn: criarPlanta,
    onSuccess: () => cliente.invalidateQueries({ queryKey: ['plantas'] }),
  })
}
```

O `invalidateQueries` diz “estragou”: toda consulta cuja chave **começa** com `'plantas'` é marcada como velha, e as que estão na tela são buscadas de novo.

## O que vem pronto

| Situação | Ele faz |
| --- | --- |
| Dois componentes pedem a mesma chave | Uma busca só |
| A rede falhou | Tenta de novo sozinho, com intervalos |
| A pessoa voltou para a aba | Atualiza, se a cópia venceu |
| Ninguém usa a cópia há alguns minutos | Descarta |

## E o Pinia?

Eles não competem. A [store](/conceitos/pinia) guarda o que é **do cliente**: tema, carrinho, menu. O Query guarda **cópias do servidor**. Copiar o resultado para uma store cria dois donos do mesmo dado.

O autor do Pinia mantém o **Pinia Colada**, com ideias parecidas (`useQuery`, chaves, validade) e o cache dentro do próprio Pinia. É uma boa escolha para quem já usa Pinia.

## Quando usar

> [!sim] Várias telas mostram os mesmos dados
>
> Painéis, lojas, qualquer sistema com listas e detalhes.

> [!nao] Uma busca só no projeto
>
> Um [ref e um fetch](/conceitos/buscar-dados-no-vue) resolvem.

Os conceitos são os mesmos do React, e há dois artigos na trilha dele: [TanStack Query](/conceitos/tanstack-query) e [mutations](/conceitos/tanstack-query-mutations).

> [!atencao] isPending ou isFetching
>
> `isPending` é “ainda **não tenho nada** para mostrar”. `isFetching` é “estou buscando, talvez com uma cópia já na tela”. Use o primeiro para a tela de espera e o segundo para um indicador discreto.
