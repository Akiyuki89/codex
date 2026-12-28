> [!definicao]
>
> Medição de visitas, chat, mapa, vídeo: tudo isso é **código de outra empresa** rodando no seu site. O módulo **Nuxt Scripts** controla **quando** ele carrega e dá tipos para usá-lo.

> [!analogia] Os prestadores de serviço
>
> O encanador, o músico e o fotógrafo não chegam todos às sete da manhã, na porta da frente, junto com os hóspedes. Cada um entra **pela lateral, na hora combinada**. E o fotógrafo só entra se o hóspede deixar.

```animacao
prestadores-na-lateral-nuxtjs
```

## O problema

Um `<script>` de terceiros disputa a mesma linha de execução que atende aos cliques. Dez deles fazem o botão demorar meio segundo para responder, por mais leve que seja o seu código.

## Instalar

```bash
npm install @nuxt/scripts
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/scripts'],
})
```

## Um script qualquer

Para o exemplo rodar sem depender de ninguém, o "serviço externo" é um arquivo nosso:

```js public/contador.js
window.contador = { somar: (a, b) => a + b }
```

```vue app/pages/index.vue
<script setup lang="ts">
interface Contador { somar: (a: number, b: number) => number }

const { status, load, onLoaded } = useScript<Contador>('/contador.js', {
  trigger: 'manual',
  use: () => (window as unknown as { contador: Contador }).contador,
})

const total = ref<number>()
onLoaded((c) => { total.value = c.somar(2, 3) })
</script>

<template>
  <button @click="load()">Carregar</button>
  <p>{{ status }} {{ total }}</p>
</template>
```

Nada é baixado até o clique. `use` diz onde o script deixa as funções dele, e `onLoaded` roda quando estão prontas.

## Quando carregar

| `trigger` | Carrega |
|---|---|
| Sem opção | Assim que o Nuxt termina de montar a página |
| `'manual'` | Quando você chamar `load()` |
| Uma promessa | Quando ela terminar, como a do consentimento |
| `useScriptTriggerElement(...)` | Quando um elemento aparece ou recebe o mouse |
| `useScriptTriggerIdleTimeout(...)` | Depois de um tempo |

## Google Analytics com consentimento

```vue app/components/AvisoCookies.vue
<script setup lang="ts">
const escolha = useCookie<'sim' | 'nao' | null>('medicao', { maxAge: 60 * 60 * 24 * 180 })
const consentimento = useScriptTriggerConsent()

useScriptGoogleAnalytics({
  id: 'G-XXXXXXX',
  scriptOptions: { trigger: consentimento },
})

onMounted(() => { if (escolha.value === 'sim') consentimento.accept() })

function responder(r: 'sim' | 'nao') {
  escolha.value = r
  if (r === 'sim') consentimento.accept()
}
</script>

<template>
  <div v-if="!escolha" role="region" aria-label="Aviso de cookies">
    <p>Podemos medir as visitas?</p>
    <button @click="responder('sim')">Sim</button>
    <button @click="responder('nao')">Não</button>
  </div>
</template>
```

O script só é baixado depois do "Sim", e a resposta fica guardada. Pela LGPD, medir para publicidade sem consentimento é problema.

## Fachadas: vídeo e mapa

Um vídeo do YouTube incorporado baixa centenas de kilobytes antes de alguém dar o play. Uma *fachada* mostra só a capa, e busca o resto no clique:

```vue Só a capa até o clique
<ScriptYouTubePlayer video-id="ID_DO_VIDEO" />
```

Há componentes assim para Vimeo, mapas do Google, PayPal, Intercom e outros.

## Antes de acrescentar mais um

> [!nao] Confiança total
>
> Um script de fora pode ler tudo o que está na página, inclusive o que se digita. Só use de quem você confia, e **nunca** na tela de pagamento sem necessidade. Uma [política de segurança](/conceitos/seguranca-no-nuxt) limita de onde eles vêm.

> [!atencao] Pergunte se alguém usa
>
> Muitos sites carregam três ferramentas de medição, e a equipe olha uma. Tirar um script é a otimização mais barata que existe.
