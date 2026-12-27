> [!definicao]
>
> Um **plugin** é uma função que roda **quando o aplicativo Vue é criado**, antes da primeira página. Serve para ligar uma biblioteca do Vue, registrar uma [diretiva](/conceitos/diretivas-personalizadas-no-vue) ou oferecer uma ferramenta a todos os componentes.

> [!analogia] A equipe que chega antes
>
> Antes de o teatro abrir, os técnicos ligam o som, testam a luz e deixam os microfones no lugar. O ator **só pega e usa**. Se cada ator montasse o próprio som ao entrar em cena, o espetáculo não começaria.

```animacao
tecnicos-do-teatro-nuxtjs
```

## Ligar algo do Vue

No Vue puro, você escreve `app.use(...)` no `main.ts`. O Nuxt não tem esse arquivo: use um plugin.

```ts app/plugins/foco.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('foco', {
    mounted: (el: HTMLElement) => el.focus(),
    getSSRProps: () => ({}), // no servidor, não faz nada
  })
})
```

```vue app/pages/index.vue
<script setup lang="ts">
const { $moeda } = useNuxtApp()
</script>

<template>
  <input v-foco aria-label="Buscar">
  <p>{{ $moeda(420) }}</p>
</template>
```

## Oferecer uma ferramenta

O que você devolve em `provide` ganha um `$` na frente e fica disponível em toda parte, com tipo:

```ts app/plugins/moeda.ts
export default defineNuxtPlugin(() => {
  const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
  return {
    provide: { moeda: (valor: number) => formato.format(valor) },
  }
})
```

```bash
curl -s http://localhost:3000/ | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>R$ 420,00</p>
```

> [!atencao] Plugin ou função comum?
>
> Este exemplo caberia em [`app/utils`](/conceitos/auto-imports-no-nuxt), sem plugin nenhum. Use plugin quando algo precisa ser **preparado uma vez** ou precisa do app Vue.

## Onde ele roda

| Arquivo | Servidor | Navegador |
|---|---|---|
| `mapa.ts` | Sim | Sim |
| `mapa.client.ts` | Não | Sim |
| `mapa.server.ts` | Sim | Não |

Uma biblioteca que mexe em `window` já ao ser importada quebra no servidor. O final `.client` resolve:

```ts app/plugins/teclado.client.ts
export default defineNuxtPlugin(() => {
  window.addEventListener('keydown', (e) => {
    if (e.key === '?') console.log('Ajuda')
  })
})
```

## A ordem

Os plugins rodam um de cada vez, em ordem alfabética. Se um depende do outro, numere (`01.api.ts`, `02.login.ts`) ou declare:

```ts app/plugins/login.ts
export default defineNuxtPlugin({
  name: 'login',
  dependsOn: ['relogio'],
  setup() {
    const { $agora } = useNuxtApp()
    if (import.meta.server) console.log('login preparado', typeof $agora())
  },
})
```

```ts app/plugins/relogio.ts
export default defineNuxtPlugin({
  name: 'relogio',
  setup: () => ({ provide: { agora: () => Date.now() } }),
})
```

> [!nao] Um await segura o site
>
> Um plugin que espera dois segundos por uma API atrasa **todas** as páginas em dois segundos. Com `parallel: true`, os outros plugins não esperam por ele. Melhor ainda é buscar no componente que precisa.

## Hooks do aplicativo

Um plugin também pode reagir a momentos da vida do app:

| Hook | Quando |
|---|---|
| `app:mounted` | O Vue assumiu a página, no navegador |
| `page:finish` | Uma troca de página terminou |
| `vue:error` | Um componente lançou um erro |

```ts app/plugins/erros.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('vue:error', (erro) => {
    console.error('Enviar para o monitoramento:', erro)
  })
})
```

É assim que ferramentas de [observabilidade](/conceitos/observabilidade-no-nuxt) se conectam.

> [!nao] Só a raiz da pasta
>
> Um arquivo em `plugins/mapa/ajuda.ts` não é carregado. Isso é útil: você pode ter arquivos de apoio em subpastas.
