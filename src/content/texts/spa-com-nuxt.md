> [!definicao]
>
> Uma **SPA** (*single-page application*, aplicação de página única) é um site em que o servidor manda uma **casca vazia** e o navegador monta tudo. No Nuxt, uma linha liga esse modo: `ssr: false`.

> [!analogia] O móvel desmontado
>
> A loja entrega uma caixa. Dentro estão as tábuas, os parafusos e o manual. **Você monta em casa**. A entrega é barata, mas ninguém se senta na cadeira nos primeiros minutos. Com SSR, a cadeira chega montada, e a loja paga o montador.

```animacao
cadeira-na-caixa-nuxtjs
```

## Desligar em tudo

```ts nuxt.config.ts
export default defineNuxtConfig({
  ssr: false,
})
```

```vue app/pages/index.vue
<template>
  <main>Painel da pousada</main>
</template>
```

O texto não está mais no HTML:

```bash
curl -s http://localhost:3000/ | grep -c 'Painel da pousada'
curl -s http://localhost:3000/ | grep -o '<div id="__nuxt">.*</p></div>'
```

```text Resposta
0
<div id="__nuxt"></div><div id="__nuxt-loader"><p>Abrindo o painel</p></div>
```

O `__nuxt` está vazio, esperando o JavaScript.

## A tela de espera

Aquele "Abrindo o painel" vem deste arquivo, que o Nuxt cola no HTML:

```html app/spa-loading-template.html
<p>Abrindo o painel</p>
```

É HTML puro: não aceita componentes do Vue. Se quiser estilo, ponha uma tag `<style>` ali dentro. Ele some sozinho quando a primeira página fica pronta.

## Desligar só numa parte

Um site de pousada tem páginas públicas, que o Google precisa ler, e um painel atrás de login. Não é preciso escolher um modo para tudo:

```ts nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/painel/**': { ssr: false },
  },
})
```

O resto continua com o conteúdo pronto. As outras opções estão em [routeRules](/conceitos/route-rules).

## Quando vale a pena

> [!sim] Bom para
>
> Painel interno, ferramenta de edição, tela em que tudo depende de quem entrou. Ninguém busca essas páginas no Google.

> [!sim] Você ganha
>
> Código mais livre: `window` e `localStorage` funcionam no `setup`, porque nada roda no servidor.

> [!nao] Ruim para
>
> Loja, blog, página de venda. Quem visita vê uma tela de espera, e a prévia do link no WhatsApp sai em branco.

## E a API?

| Comando | O que sai | A pasta `server/` funciona? |
| --- | --- | --- |
| `nuxt build` | Um servidor que entrega a casca e a API | Sim |
| `nuxt generate` | Só arquivos | Não |

Com `generate`, a pasta `.output/public` pode ir para qualquer hospedagem de arquivos. Configure-a para devolver o `200.html` quando o endereço não existir como arquivo. Assim, abrir `/painel/reservas` direto funciona, e o roteador do navegador assume.

> [!atencao] Não é uma tranca
>
> `ssr: false` não esconde o painel de ninguém. O código das telas vai para o navegador de qualquer visitante. O que protege os dados é a [verificação na API](/conceitos/proteger-rotas-no-nuxt).
