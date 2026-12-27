> [!definicao]
>
> No Nuxt, um componente salvo em **`app/components`** vira uma **tag disponível em todo o projeto**. O nome da tag vem do caminho do arquivo.

> [!analogia] A despensa etiquetada
>
> Numa casa com despensa arrumada, você diz "arroz integral" e todos sabem: prateleira *arroz*, pote *integral*. Ninguém cadastra o pote numa lista. O **lugar já é o nome**. Em `app/components`, a pasta é a prateleira e o arquivo é o pote.

```animacao
prateleira-e-pote-nuxtjs
```

## Do caminho ao nome

| Arquivo em `app/components` | Tag |
| --- | --- |
| `Rodape.vue` | `<Rodape />` |
| `quarto/Cartao.vue` | `<QuartoCartao />` |
| `quarto/QuartoFoto.vue` | `<QuartoFoto />` |
| `quarto/(lista)/Filtro.vue` | `<QuartoFiltro />` |

A repetição é removida: `quarto/QuartoFoto.vue` não vira `QuartoQuartoFoto`. A pasta entre parênteses só organiza.

> [!sim] Dê ao arquivo o nome completo
>
> Prefira `quarto/QuartoCartao.vue` a `quarto/Cartao.vue`. As duas geram a mesma tag, mas a primeira se acha na busca do editor.

```vue app/components/quarto/QuartoCartao.vue
<script setup lang="ts">
defineProps<{ nome: string }>()
</script>

<template>
  <article>{{ nome }}</article>
</template>
```

```vue app/pages/index.vue
<script setup lang="ts">
const mapaAberto = ref(false)
</script>

<template>
  <main>
    <QuartoCartao nome="Suíte Mar" />
    <button @click="mapaAberto = true">Ver no mapa</button>
    <LazyMapaDaRegiao v-if="mapaAberto" />
  </main>
</template>
```

```vue app/components/MapaDaRegiao.vue
<template>
  <section>Mapa com as praias</section>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<article>.*</article>'
```

```html Resposta
<article>Suíte Mar</article>
```

## O prefixo Lazy

O mapa do exemplo é pesado, e muita gente nunca o abre. Ao escrever **`<LazyMapaDaRegiao>`** no lugar de `<MapaDaRegiao>`, você pede ao Nuxt para pôr o código dele num arquivo **à parte**. Com o `v-if`, esse arquivo só é baixado quando `mapaAberto` vira verdadeiro.

Não é preciso criar outro componente. O prefixo funciona com qualquer um da pasta.

> [!nao] Lazy em tudo
>
> Um componente que sempre aparece no topo da página será baixado de qualquer jeito. O `Lazy` ali só acrescenta uma viagem. Use no que fica escondido ou lá embaixo. Para adiar também o trabalho do Vue, veja a [hidratação tardia](/conceitos/hidratacao-tardia-no-nuxt).

## Escolher o componente na hora

A tag dinâmica `<component :is>` precisa do componente de verdade, e não do nome em texto. Pegue-o em `#components`:

```vue app/pages/avisos.vue
<script setup lang="ts">
import { AvisoChuva, AvisoSol } from '#components'

const chove = ref(true)
const aviso = computed(() => (chove.value ? AvisoChuva : AvisoSol))
</script>

<template>
  <main>
    <component :is="aviso" />
  </main>
</template>
```

```vue app/components/AvisoChuva.vue
<template>
  <p>Leve o guarda-chuva</p>
</template>
```

```vue app/components/AvisoSol.vue
<template>
  <p>Dia de praia</p>
</template>
```

```bash
curl -s http://localhost:3000/avisos | grep -o '<p>.*</p>'
```

```html Resposta
<p>Leve o guarda-chuva</p>
```

## Sufixos que mudam onde ele roda

| Arquivo | Onde desenha |
| --- | --- |
| `Mapa.vue` | No servidor e no navegador |
| `Mapa.client.vue` | [Só no navegador](/conceitos/clientonly) |
| `Mapa.server.vue` | [Só no servidor](/conceitos/server-components-no-nuxt) |

## Um erro comum

> [!nao] Tag que não aparece
>
> Se o Vue avisa *Failed to resolve component*, confira o nome completo: um arquivo em `quarto/Cartao.vue` não é `<Cartao>`, é `<QuartoCartao>`.

> [!atencao] Sem prefixo de pasta
>
> Quer que só o nome do arquivo valha? Use `components: [{ path: '~/components', pathPrefix: false }]`. Em troca, dois arquivos com o mesmo nome em pastas diferentes passam a brigar.
