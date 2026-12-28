> [!definicao]
>
> As **`routeRules`** são uma lista de **regras por endereço**. Para cada parte do site, você diz como ela deve ser servida: pronta desde o build, montada na hora, guardada por dez minutos ou só no navegador. Misturar modos no mesmo projeto se chama **renderização híbrida**.

> [!analogia] As faixas da estrada
>
> Numa rodovia, cada faixa tem a sua regra: ônibus, caminhão, pedágio automático. A estrada é **uma só**, e a placa no começo da faixa diz o que vale ali. Sem placas, todos andariam na velocidade do caminhão mais lento.

```animacao
faixas-da-estrada-nuxtjs
```

## Uma pousada, quatro necessidades

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },
    '/quartos/**': { swr: 600 },
    '/painel/**': { ssr: false },
    '/apartamentos/**': { redirect: { to: '/quartos/**', statusCode: 301 } },
    '/api/**': { cors: true, headers: { 'x-pousada': 'vento-sul' } },
  },
})
```

| Regra | O que acontece |
| --- | --- |
| `prerender: true` | A página é [gerada no build](/conceitos/geracao-estatica-no-nuxt) |
| `swr: 600` | A página fica [guardada por 10 minutos](/conceitos/swr-e-isr-no-nuxt) |
| `ssr: false` | O conteúdo é montado [só no navegador](/conceitos/spa-com-nuxt) |
| `redirect` | Quem pede um endereço vai para outro |
| `cors: true` | Outros sites podem chamar a rota pelo navegador |
| `headers` | Cabeçalhos somados à resposta |

O `**` significa "qualquer coisa daqui para baixo". Um `*` vale por um trecho só.

```vue app/pages/index.vue
<template>
  <main>Início</main>
</template>
```

```vue app/pages/quartos/[slug].vue
<template>
  <main>Quarto {{ $route.params.slug }}</main>
</template>
```

```vue app/pages/painel/index.vue
<template>
  <main>Painel</main>
</template>
```

```ts server/api/vagas.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({ vagas: 3 }))
```

## Conferir pelos cabeçalhos

```bash
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/apartamentos/mar
curl -s -i http://localhost:3000/quartos/mar | grep -i '^cache-control'
curl -s -i http://localhost:3000/api/vagas | grep -i '^x-pousada\|^access-control-allow-origin'
curl -s http://localhost:3000/painel | grep -c '<main>'
```

```text Resposta
301 http://localhost:3000/quartos/mar
cache-control: s-maxage=600, stale-while-revalidate
access-control-allow-origin: *
x-pousada: vento-sul
0
```

O `0` no fim mostra que o painel não veio no HTML.

## Quando duas regras batem

As regras se **somam**, e a mais específica ganha onde houver conflito. Dá para abrir uma exceção:

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/blog/**': { swr: 3600 },
    '/blog/rascunhos/**': { swr: false },
  },
})
```

## Como decidir

**Pergunte nesta ordem**

```fluxo
O conteúdo é igual para todos e muda pouco? prerender
É igual para todos e muda às vezes? swr
Muda a cada visita ou por pessoa? Não escreva regra: o SSR é o padrão
Está atrás de login e não precisa de busca? ssr false
```

## Duas coisas que elas não fazem

> [!nao] Proteger uma área
>
> Uma regra não verifica quem é a pessoa. E `redirect` e `proxy` são aplicados **antes** do seu [middleware de servidor](/conceitos/middleware-de-servidor-no-nuxt). Não os use em endereços que precisam de login.

> [!nao] Funcionar no nuxt generate
>
> Sem servidor, não há quem aplique cache ou redirecionamento. Use `nuxt build`.

> [!atencao] Cache e página pessoal não combinam
>
> Uma regra `swr` em `/minha-conta` guardaria a página da primeira pessoa e a entregaria às outras. O Nuxt reduz o risco ao retirar os cookies nas rotas com `swr`, mas aí a página simplesmente não reconhece ninguém. Deixe áreas pessoais sem cache.
