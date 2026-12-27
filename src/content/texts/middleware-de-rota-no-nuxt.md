> [!definicao]
>
> Um **middleware de rota** é uma função que roda **antes de a página abrir**. Ela olha para onde a pessoa vai e decide: deixa passar, manda para outro lugar ou barra.

> [!analogia] O porteiro
>
> O porteiro da pousada fica entre a rua e os quartos. Ele olha a ficha: hóspede registrado **passa**, quem ainda não fez o check-in vai **para a recepção**, e quem procura um quarto em obras **não entra**. O quarto não precisa saber de nada disso.

```animacao
porteiro-na-entrada-nuxtjs
```

## Um porteiro para uma página

```ts app/middleware/com-reserva.ts
export default defineNuxtRouteMiddleware((to) => {
  const reserva = useCookie('reserva')

  if (!reserva.value) {
    return navigateTo({ path: '/recepcao', query: { voltar: to.fullPath } })
  }
})
```

A página chama o porteiro pelo nome do arquivo:

```vue app/pages/meu-quarto.vue
<script setup lang="ts">
definePageMeta({ middleware: 'com-reserva' })
</script>

<template>
  <main>Seu quarto</main>
</template>
```

```vue app/pages/recepcao.vue
<template>
  <main>Faça o check-in</main>
</template>
```

Sem o [cookie](/conceitos/usecookie), há desvio. Com ele, a página abre:

```bash
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/meu-quarto
curl -s -H 'Cookie: reserva=42' http://localhost:3000/meu-quarto | grep -o '<main>.*</main>'
```

```text Resposta
302 http://localhost:3000/recepcao?voltar=/meu-quarto
<main>Seu quarto</main>
```

## O que a função pode devolver

| Retorno | O que acontece |
| --- | --- |
| Nada | A pessoa passa |
| `return navigateTo('/recepcao')` | É desviada |
| `return abortNavigation()` | Fica onde estava. Na primeira visita, vê um 404 |
| `return abortNavigation(createError({ status: 403 }))` | Vê a página de erro com esse código |

> [!nao] Esquecer o return
>
> `navigateTo('/recepcao')` sem `return` não para a fila. A página protegida pode abrir mesmo assim.

## Um porteiro para o site inteiro

O sufixo **`.global`** faz o arquivo rodar em toda troca de página, sem ninguém chamar:

```ts app/middleware/manutencao.global.ts
export default defineNuxtRouteMiddleware((to) => {
  if (to.path === '/piscina') {
    return abortNavigation(createError({ status: 503, statusText: 'Em obras' }))
  }
})
```

```vue app/pages/piscina.vue
<template>
  <main>Piscina</main>
</template>
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/piscina
```

```text Resposta
503
```

Os globais rodam primeiro, em ordem alfabética. Depois vêm os da página, na ordem da lista. Se a ordem importa, numere: `01.sessao.global.ts`, `02.idioma.global.ts`.

Para uma regra de uma página só, escreva a função direto na ficha: `definePageMeta({ middleware: (to) => { … } })`.

## Use `to`, e não `useRoute`

No meio da troca, "a rota atual" não quer dizer nada: a pessoa já saiu de uma e ainda não chegou à outra. O middleware recebe **`to`** (para onde vai) e **`from`** (de onde vem). Use os dois.

## Ele roda dos dois lados

Na primeira visita, o middleware roda **no servidor** e **de novo no navegador**, quando o Vue assume. Daí em diante, só no navegador. Para limitar:

```ts app/middleware/so-no-navegador.ts
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return

  localStorage.setItem('ultima-visita', new Date().toISOString())
})
```

## Não confunda os dois middlewares

| | `app/middleware` | [`server/middleware`](/conceitos/middleware-de-servidor-no-nuxt) |
| --- | --- | --- |
| Vigia | A troca de páginas | Toda requisição ao servidor |
| Vê chamadas à API? | Não | Sim |

> [!atencao] O porteiro não guarda o cofre
>
> O código daqui também roda no navegador, onde o visitante manda. Ele organiza a visita, mas **não protege dados**. Quem chama `/api/reservas` direto nunca passa por este porteiro. Verifique o acesso também [na rota da API](/conceitos/proteger-rotas-no-nuxt).
