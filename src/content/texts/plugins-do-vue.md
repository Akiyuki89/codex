> [!definicao]
>
> Um **plugin** é um pacote que **prepara a aplicação inteira**: registra componentes, diretivas ou dados que qualquer tela poderá usar. Ele é instalado com `app.use(plugin, opcoes)`.

> [!analogia] O técnico da internet
>
> Ele vem **uma vez**, instala o aparelho na entrada da casa e vai embora. A partir daí, todos os quartos têm sinal, e ninguém precisa chamar o técnico de novo. O `install` é a visita dele.

```animacao
tecnico-da-internet-vuejs
```

## Um plugin de moeda

O objetivo: formatar preços em qualquer componente, com a moeda definida **uma vez**.

```ts plugin-moeda.ts
import { inject, type InjectionKey, type Plugin } from 'vue'

type Formatar = (valor: number) => string

interface OpcoesMoeda {
  idioma: string
  moeda: string
}

const chave: InjectionKey<Formatar> = Symbol('moeda')

export const pluginMoeda: Plugin<[OpcoesMoeda]> = {
  install(app, opcoes) {
    const formatador = new Intl.NumberFormat(opcoes.idioma, {
      style: 'currency',
      currency: opcoes.moeda,
    })
    app.provide(chave, (valor) => formatador.format(valor))
  },
}

export function useMoeda(): Formatar {
  const formatar = inject(chave)
  if (!formatar) throw new Error('Instale o pluginMoeda com app.use')
  return formatar
}
```

```ts main.ts
import { createApp } from 'vue'
import PrecoDaPlanta from './PrecoDaPlanta.vue'
import { pluginMoeda } from './plugin-moeda'

createApp(PrecoDaPlanta).use(pluginMoeda, { idioma: 'pt-BR', moeda: 'BRL' }).mount('#app')
```

```vue PrecoDaPlanta.vue
<script setup lang="ts">
import { useMoeda } from './plugin-moeda'

const formatar = useMoeda()
</script>

<template>
  <p>{{ formatar(35) }}</p>
</template>
```

O plugin **oferece** com [provide](/conceitos/provide-e-inject), e o composable `useMoeda` **pega**. O [Pinia](/conceitos/pinia) e o [Vue Router](/conceitos/vue-router) funcionam assim.

## O que cabe no install

| Chamada | Disponibiliza |
| --- | --- |
| `app.provide` | Dados e funções, por `inject` |
| `app.component` | Um componente global |
| `app.directive` | Uma [diretiva](/conceitos/diretivas-personalizadas-no-vue) global |
| `app.config.globalProperties` | Algo acessível em **todo template**, como `$moeda` |

O último é comum em código antigo. Ele pede configuração extra para ter tipos, e no script do componente não aparece. Prefira o par provide e composable.

## Preciso mesmo de um plugin?

> [!sim] Vale
>
> Você precisa de **opções da aplicação** (moeda, endereço da API, idioma) ou publica um pacote para outros projetos.

> [!nao] Exagero
>
> Uma função que não depende da aplicação. Exporte-a de um arquivo e importe onde usar.

## Instalar duas vezes

Chamar `app.use` duas vezes com o mesmo plugin não repete a instalação: a segunda é ignorada, com um aviso no desenvolvimento.

> [!atencao] A ordem conta
>
> Se um plugin usa outro dentro do `install`, o usado precisa vir **antes**. E todos vêm antes do `mount`, como explica o artigo de [createApp](/conceitos/createapp-no-vue).
