> [!definicao]
>
> O **payload** é o pacote de **dados que o servidor manda junto com a página**. Nele vão os resultados das buscas e o estado compartilhado, para o navegador continuar de onde o servidor parou.

> [!analogia] A mala de mão
>
> Você se muda para outra cidade. Os móveis já estão montados na casa nova: é o HTML. Mas você leva uma **mala de mão** com documentos e remédios, porque vai precisar deles **assim que chegar**. Sem a mala, teria de voltar para buscar. E mala pesada atrasa a viagem.

```animacao
mala-de-mao-nuxtjs
```

## Ver a mala por dentro

```ts server/api/quarto.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => ({ nome: 'Suíte Mar', diaria: 320 }))
```

```vue app/pages/index.vue
<script setup lang="ts">
const { data: quarto } = await useFetch('/api/quarto', { key: 'quarto' })
const visitante = useState('visitante', () => 'Ana')
</script>

<template>
  <main>{{ visitante }} viu {{ quarto?.nome }}</main>
</template>
```

No fim do HTML há uma tag `<script>` que não é código: são dados.

```bash
curl -s http://localhost:3000/ | grep -o 'id="__NUXT_DATA__"[^<]*' | sed 's/^[^>]*>//'
```

```json Resposta
[{"data":1,"state":6,"_errors":9,"serverRendered":11,"path":12},["ShallowReactive",2],{"quarto":3},{"nome":4,"diaria":5},"Suíte Mar",320,["Reactive",7],{"$svisitante":8},"Ana",["ShallowReactive",10],{"quarto":-1},true,"\u002F"]
```

Você não precisa entender o formato. Repare só no conteúdo: `Suíte Mar`, `320` e `Ana` estão lá. O `quarto` veio do `useFetch`, e o `visitante`, do `useState`.

## O que isso evita

**Com payload**

```fluxo
O servidor busca o quarto
Escreve o HTML e põe o quarto na mala
O navegador abre a mala
Usa o dado, sem chamar a API
```

Por isso a busca da página se faz com [`useFetch`](/conceitos/usefetch) ou [`useAsyncData`](/conceitos/useasyncdata). Um `$fetch` solto no `setup` não põe nada na mala, e a API é chamada duas vezes.

## O que cabe

O payload aceita mais que JSON: `Date`, `Map`, `Set`, `BigInt`, `ref` e objetos dentro de objetos chegam inteiros.

> [!nao] Não cabe
>
> Funções, símbolos e objetos de classes suas. O Nuxt avisa com um erro na hora de montar a página. Guarde só os dados, e não o objeto que sabe fazer coisas.

Cuidado com um detalhe: a **resposta da sua API** passa antes por JSON. Uma `Date` devolvida por `server/api` já chega ao `useFetch` como texto.

## Mala leve

Tudo que está em `data` vai no HTML, mesmo o que a tela não usa. Uma API que devolve cinquenta campos por quarto faz a página pesar sem ninguém ver. Corte com `pick` ou `transform`, em [transformar dados](/conceitos/transformar-dados-no-nuxt).

> [!nao] Dado secreto na busca
>
> Quem abrir "ver código-fonte" lê a mala inteira. Se a API devolve o CPF do hóspede e a tela só mostra o nome, o CPF **vazou**. Corte no servidor, e não no template.

## O arquivo `_payload.json`

Numa página [gerada no build](/conceitos/geracao-estatica-no-nuxt) ou guardada em [cache](/conceitos/swr-e-isr-no-nuxt), o Nuxt também grava a mala num arquivo ao lado, o `_payload.json`. Quem chega àquela página por um link baixa só esse arquivo, sem acordar a API.

> [!atencao] Onde olhar
>
> No Nuxt DevTools, a aba **Payload** mostra tudo o que viajou, já traduzido. É o primeiro lugar para olhar quando uma página pesa mais do que deveria.
