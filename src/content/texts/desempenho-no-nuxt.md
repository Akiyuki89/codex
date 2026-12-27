> [!definicao]
>
> **Desempenho** é quanto a pessoa espera até ver e até usar a página. No Nuxt, a espera tem três partes: **montar o HTML** no servidor, **baixar** o que ele pede e **hidratar** a página no navegador.

> [!analogia] A mochila da trilha
>
> Na subida, cada quilo conta. Quem já sabe arrumar mochila não corta comida no chute: **pesa tudo, tira o mais pesado que não faz falta** e pesa de novo. Trocar o cadarço por um mais leve não adianta com uma panela de ferro no fundo.

```animacao
mochila-da-trilha-nuxtjs
```

## Os três números

O Google mede a experiência com três valores, os Core Web Vitals:

| Medida | Pergunta | Bom | Costuma piorar por |
|---|---|---|---|
| LCP | quando o principal apareceu? | até 2,5 s | imagem pesada, servidor lento |
| INP | o clique responde logo? | até 200 ms | JavaScript demais |
| CLS | a página pula? | até 0,1 | imagem sem tamanho, fonte que troca |

Meça sempre o site **pronto** (`nuxt build` e `nuxt preview`). No `nuxt dev` os arquivos não são reduzidos e tudo parece mais lento do que é.

## Achar o peso

```bash
npx nuxt analyze
```

O comando faz o build e abre um mapa: cada retângulo é um pacote, e o tamanho do desenho é o peso dele. Procure o retângulo grande que você não esperava. Para comparar antes e depois, dê nomes com `--name=antes` e `--name=depois`.

```text O que costuma aparecer
biblioteca de datas com todos os idiomas
gráfico ou editor de texto usado em uma página só
ícones importados todos de uma vez
```

## Tirar o que não é preciso agora

```vue app/pages/index.vue
<script setup lang="ts">
const mostrarMapa = ref(false)
</script>

<template>
  <h1>Pousada Vento Sul</h1>
  <button @click="mostrarMapa = true">Ver o mapa</button>
  <LazyMapaDaRegiao v-if="mostrarMapa" />
  <LazyAvaliacoes hydrate-on-visible />
</template>
```

```vue app/components/MapaDaRegiao.vue
<template>
  <p>Mapa da região</p>
</template>
```

```vue app/components/Avaliacoes.vue
<template>
  <p>Avaliações dos hóspedes</p>
</template>
```

- O **mapa** só é baixado quando alguém pede. O prefixo `Lazy` separa o código dele.
- As **avaliações** já vêm no HTML, mas o JavaScript delas só acorda quando entram na tela. É a [hidratação tardia](/conceitos/hidratacao-tardia-no-nuxt).

```bash
curl -s http://localhost:3000/ | grep -o 'Avaliações dos hóspedes\|Mapa da região'
```

```text Resposta
Avaliações dos hóspedes
```

## Entregar o HTML mais cedo

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/sobre': { prerender: true },
    '/quartos/**': { swr: 600 },
    '/painel/**': { ssr: false },
  },
})
```

Página que não muda sai pronta do build. Página que muda pouco fica guardada por dez minutos. O critério de escolha está em [routeRules](/conceitos/route-rules).

No servidor, o atraso mais comum é uma busca esperando a outra. Dispare juntas as que não dependem entre si:

```ts app/composables/usePainel.ts
export function usePainel() {
  return useAsyncData('painel', async (_app, { signal }) => {
    const [reservas, quartos] = await Promise.all([
      $fetch<{ total: number }>('/api/reservas', { signal }),
      $fetch<{ total: number }>('/api/quartos', { signal }),
    ])
    return { reservas: reservas.total, quartos: quartos.total }
  })
}
```

## Onde olhar primeiro

| Sintoma | Tente |
|---|---|
| LCP alto por causa da foto | [NuxtImg](/conceitos/nuxt-image) com `sizes`, e `preload` só na foto principal |
| LCP alto, servidor demora | `swr`, [cache no Nitro](/conceitos/cache-no-nitro), consultas do banco |
| INP alto | menos componentes hidratados, menos scripts de terceiros |
| CLS alto | largura e altura nas imagens, [Nuxt Fonts](/conceitos/nuxt-fonts) |
| HTML enorme | `pick` ou `transform` no [useFetch](/conceitos/transformar-dados-no-nuxt) |
| Rede cheia na entrada | links buscados cedo demais; troque para buscar ao passar o mouse |

O último caso se ajusta em um lugar só. Em vez de baixar cada link que aparece na tela, o Nuxt espera a pessoa dar sinal de que vai clicar:

```ts nuxt.config.ts
export default defineNuxtConfig({
  experimental: {
    defaults: {
      nuxtLink: { prefetchOn: { visibility: false, interaction: true } },
    },
  },
})
```

> [!atencao] Um limite combinado
>
> Anote o peso do JavaScript da página inicial e confira a cada entrega. O peso cresce aos poucos, e ninguém nota sem um número para comparar.
