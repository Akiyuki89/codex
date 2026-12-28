> [!definicao]
>
> Uma store mora na **memória**: recarregou a página, ela recomeça. Para **persistir**, grave o estado no navegador e leia na volta. Um **plugin** do Pinia faz isso para várias stores de uma vez.

> [!analogia] A conta na areia
>
> Você faz contas na **areia** da praia. É rápido, mas a onda leva. Se a conta importa, **copie no caderno** antes de ir embora e, no dia seguinte, continue dali. Ninguém copia tudo: só o que vai precisar.

```animacao
conta-na-areia-vuejs
```

## Uma store só

Com o `$subscribe`, que avisa a cada mudança:

```ts lembrar.ts
import type { StoreGeneric } from 'pinia'

export function lembrar(store: StoreGeneric, chave: string) {
  const guardado = localStorage.getItem(chave)
  if (guardado) store.$patch(JSON.parse(guardado))

  store.$subscribe((_mudanca, estado) => {
    localStorage.setItem(chave, JSON.stringify(estado))
  })
}
```

Ou dentro da store, com o [VueUse](/conceitos/vueuse), trocando o `ref`:

```ts stores/preferencias.ts
import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'

export const usePreferenciasStore = defineStore('preferencias', () => {
  const tema = useLocalStorage<'claro' | 'escuro'>('tema', 'claro')

  function alternar() {
    tema.value = tema.value === 'claro' ? 'escuro' : 'claro'
  }

  return { tema, alternar }
})
```

A segunda forma é a mais curta para poucos campos.

## Para várias: um plugin

Um plugin do Pinia é uma **função** que recebe cada store no momento em que ela nasce:

```ts plugin-memoria.ts
import type { PiniaPluginContext } from 'pinia'
import { lembrar } from './lembrar'

const LEMBRADAS = ['carrinho']

export function pluginMemoria({ store }: PiniaPluginContext) {
  if (LEMBRADAS.includes(store.$id)) lembrar(store, `loja:${store.$id}`)
}
```

```ts criar-pinia.ts
import { createPinia } from 'pinia'
import { pluginMemoria } from './plugin-memoria'

export const pinia = createPinia()
pinia.use(pluginMemoria)
```

Há um pacote pronto e popular, o `pinia-plugin-persistedstate`, com opções por store. Prefira-o quando precisar de outros formatos ou de cookies.

## O que dá errado com o tempo

O formato muda, e o navegador da pessoa ainda tem o **antigo**. Um carrinho salvo em março pode quebrar o código de junho.

- Ponha uma versão na chave: `loja:v2:carrinho`.
- Confira o que leu antes de usar. Um [esquema do Zod](/conceitos/validacao-de-formularios-no-vue) serve.
- Guarde `id` e quantidade, e **não** o preço. O preço certo é o do servidor.

## O que guardar

> [!sim] Pode
>
> Tema, idioma, carrinho de quem não entrou, rascunho de texto.

> [!nao] Não pode
>
> Senha, token de acesso, dados pessoais. Qualquer script da página lê o `localStorage`. Veja [segurança](/conceitos/seguranca-no-vue).

## Ouvir as actions

O `$onAction` avisa quando uma action começa, termina ou falha. Serve para medir e registrar:

```ts registrar.ts
import type { PiniaPluginContext } from 'pinia'

export function pluginRegistro({ store }: PiniaPluginContext) {
  store.$onAction(({ name, after, onError }) => {
    after(() => console.log(`${store.$id}.${name}: feito`))
    onError((erro) => console.log(`${store.$id}.${name}: falhou`, erro))
  })
}
```

> [!atencao] O plugin vale daqui para a frente
>
> Ele só alcança as stores criadas **depois** do `pinia.use(…)` e de o Pinia ter sido instalado com `app.use(pinia)`. Num teste sem aplicação, os plugins ficam esperando.
