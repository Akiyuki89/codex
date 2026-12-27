> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o Vue 3.5. Rotas e estado global estão na [segunda cola](/conceitos/cheat-sheet-de-vue-router-e-pinia).

## Comandos

```bash
npm create vue@latest    # criar o projeto
npm run dev              # desenvolver
npm run test:unit        # testes, se o Vitest foi escolhido
npm run build            # conferir tipos e gerar a dist
npm run preview          # abrir a dist
```

## Um componente inteiro

```vue SeletorDeVasos.vue
<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'

const { nome, maximo = 10 } = defineProps<{ nome: string; maximo?: number }>()
const emit = defineEmits<{ comprar: [quantidade: number] }>()
const cor = defineModel<string>('cor', { default: 'verde' })

const quantidade = ref(1)
const cheio = computed(() => quantidade.value >= maximo)
const campo = useTemplateRef('campo')

watch(quantidade, (nova, antiga) => console.log(antiga, 'para', nova))
onMounted(() => campo.value?.focus())
</script>

<template>
  <form @submit.prevent="emit('comprar', quantidade)">
    <slot name="titulo" :nome="nome">{{ nome }}</slot>
    <input ref="campo" v-model="cor" aria-label="Cor" />
    <button type="button" :disabled="cheio" @click="quantidade++">Mais</button>
    <button>Comprar {{ quantidade }}</button>
  </form>
</template>

<style scoped>
form {
  display: grid;
}
</style>
```

```vue UsoDoSeletor.vue
<script setup lang="ts">
import { ref } from 'vue'
import SeletorDeVasos from './SeletorDeVasos.vue'

const cor = ref('azul')
const pedido = ref(0)
</script>

<template>
  <SeletorDeVasos v-model:cor="cor" nome="Vaso" :maximo="3" @comprar="(q) => (pedido = q)">
    <template #titulo="{ nome }">
      <h2>{{ nome }} {{ cor }}</h2>
    </template>
  </SeletorDeVasos>
  <p>Pedido: {{ pedido }}</p>
</template>
```

## Template

| Escreva | Para |
| --- | --- |
| `{{ nome }}` | [Mostrar um valor](/conceitos/interpolacao-no-vue) |
| `:href="link"` | [Ligar um atributo](/conceitos/v-bind) |
| `:class="{ ativa: ok }"` | [Classe condicional](/conceitos/classes-e-estilos-no-vue) |
| `v-if`, `v-else-if`, `v-else` | [Criar ou não](/conceitos/v-if-e-v-show) |
| `v-show="ok"` | Esconder com CSS |
| `v-for="p in lista" :key="p.id"` | [Repetir](/conceitos/v-for-e-key) |
| `@click="f"` | [Ouvir](/conceitos/eventos-no-vue) |
| `@submit.prevent`, `@keyup.enter`, `.stop`, `.once` | [Modificadores](/conceitos/modificadores-de-evento-no-vue) |
| `v-model.trim`, `.number`, `.lazy` | [Campos](/conceitos/v-model) |
| `#nome="{ x }"` | [Slot com dados](/conceitos/slots-com-escopo-no-vue) |

## Reatividade

| Função | Use para |
| --- | --- |
| [`ref(x)`](/conceitos/ref-no-vue) | Qualquer estado |
| [`reactive(obj)`](/conceitos/reactive-no-vue) | Objeto que você não troca nem desmonta |
| [`computed(() => …)`](/conceitos/computed-no-vue) | Valor que sai de outros |
| [`watch(x, (novo, antigo) => …)`](/conceitos/watch-no-vue) | Agir quando algo específico muda |
| [`watchEffect(() => …)`](/conceitos/watcheffect) | Agir agora e quando mudar o que foi lido |
| [`await nextTick()`](/conceitos/nexttick) | Esperar a tela atualizar |
| [`toRefs(obj)`](/conceitos/torefs-e-tovalue) | Desmontar um `reactive` sem perder a ligação |
| [`shallowRef(x)`](/conceitos/reatividade-rasa-no-vue) | Dado grande, trocado inteiro |

Fonte do `watch`: um ref, uma função (`() => obj.campo`) ou uma lista. Opções: `immediate`, `deep`, `once`, `flush: 'post'`.

## Componentes

| Peça | Papel |
| --- | --- |
| [`defineProps`](/conceitos/props-no-vue) | O que entra |
| [`defineEmits`](/conceitos/emits-no-vue) | O que avisa |
| [`defineModel`](/conceitos/definemodel) | Valor que vai e volta |
| [`<slot>`](/conceitos/slots-no-vue) | Espaço para o conteúdo do pai |
| [`provide`, `inject`](/conceitos/provide-e-inject) | Atravessar vários níveis |
| [`defineExpose`](/conceitos/refs-de-template-no-vue) | Abrir algo para quem tem a ref |
| [`useAttrs`](/conceitos/atributos-herdados-no-vue) | O que veio e não é prop |

## Ciclo de vida

O corpo do script, depois `onBeforeMount`, `onMounted`, `onBeforeUpdate`, `onUpdated`, `onBeforeUnmount` e `onUnmounted`. Com [KeepAlive](/conceitos/keepalive), também `onActivated` e `onDeactivated`.

## Prontos

`<Transition>`, `<TransitionGroup>`, `<Teleport to="body">`, `<KeepAlive>`, `<Suspense>` (experimental) e `<component :is="Peca">`.

## Estilo

| Escreva | Para |
| --- | --- |
| `<style scoped>` | [Só neste componente](/conceitos/estilos-com-escopo-no-vue) |
| `:deep(.x)` | Alcançar um filho |
| `:slotted(p)` | O que veio no slot |
| `v-bind(cor)` | Usar um valor do script no CSS |

> [!atencao] Na dúvida
>
> Dá para calcular a partir do que já existe? `computed`. É de um componente só? `ref` nele. Várias telas usam? [Store](/conceitos/pinia). Veio do servidor? [Uma camada de busca](/conceitos/tanstack-query-no-vue).
