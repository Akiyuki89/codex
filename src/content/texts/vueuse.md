> [!definicao]
>
> O **VueUse** é uma **biblioteca de composables prontos**: guardar no navegador, detectar o modo escuro, copiar um texto, saber se um elemento está visível.

> [!analogia] A caixa de ferramentas do vizinho
>
> Você precisa apertar um parafuso. Pode fabricar uma chave de fenda ou bater na porta do vizinho, que tem **uma de cada**, já testadas. Vale só lembrar de pegar a chave, não a oficina inteira.

```animacao
ferramenta-do-vizinho-vuejs
```

## Instalar

```bash
npm install @vueuse/core
```

## Quatro que você vai usar

```vue PainelDaLoja.vue
<script setup lang="ts">
import { onClickOutside, refDebounced, useClipboard, useLocalStorage } from '@vueuse/core'
import { ref, useTemplateRef } from 'vue'

const favoritos = useLocalStorage<string[]>('favoritos', [])

const termo = ref('')
const termoPausado = refDebounced(termo, 300)

const { copy, copied } = useClipboard()

const menu = useTemplateRef('menu')
const aberto = ref(false)
onClickOutside(menu, () => {
  aberto.value = false
})
</script>

<template>
  <button @click="favoritos.push('Jiboia')">Favoritar ({{ favoritos.length }})</button>

  <input v-model="termo" aria-label="Buscar" />
  <p>Busca: {{ termoPausado }}</p>

  <button @click="copy('PLANTA10')">{{ copied ? 'Copiado!' : 'Copiar cupom' }}</button>

  <div ref="menu">
    <button @click="aberto = !aberto">Menu</button>
    <p v-if="aberto">Suculentas, folhagens</p>
  </div>
</template>
```

- **`useLocalStorage`** é um `ref` que se grava sozinho no navegador e volta na próxima visita.
- **`refDebounced`** espera a pausa na digitação, como o que você viu em [composables com parâmetros](/conceitos/composables-flexiveis).
- **`useClipboard`** copia e avisa por um instante que copiou.
- **`onClickOutside`** percebe o clique fora do elemento.

## Um mapa do que existe

| Assunto | Exemplos |
| --- | --- |
| Guardar | `useLocalStorage`, `useSessionStorage` |
| Tela | `useWindowSize`, `useMediaQuery`, `useDark` |
| Elementos | `useIntersectionObserver`, `useElementSize`, `useInfiniteScroll` |
| Tempo | `useIntervalFn`, `useDebounceFn`, `useNow` |
| Navegador | `useClipboard`, `useOnline`, `useTitle`, `useEventListener` |
| Estado | `useToggle`, `createSharedComposable` |

## Leia o código deles

Cada função é pequena, e o site mostra o código. É uma das melhores maneiras de aprender a escrever [composables](/conceitos/composables): como limpam, como tratam o servidor, como aceitam qualquer formato de parâmetro.

## Quando usar

> [!sim] O detalhe é chato de acertar
>
> Clique fora, visibilidade, rolagem infinita, teclado. Há casos de borda que eles já encontraram.

> [!nao] Uma linha resolve
>
> Para trocar um booleano, `aberto = !aberto` dispensa biblioteca.

> [!nao] Dados do servidor
>
> O `useFetch` do VueUse é básico. Para cache e atualização, veja [TanStack Query](/conceitos/tanstack-query-no-vue).

> [!atencao] useLocalStorage não é cofre
>
> Qualquer script da página lê o que está ali. Preferências, sim. Senhas e tokens de acesso, não. Veja [segurança](/conceitos/seguranca-no-vue).
