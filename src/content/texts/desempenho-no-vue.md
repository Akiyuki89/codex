> [!definicao]
>
> Há dois tipos de lentidão. A de **carga**: a página demora a abrir. E a de **atualização**: abriu, mas engasga ao digitar ou clicar. As causas e os remédios são **diferentes**.

> [!analogia] A goteira
>
> A sala tem uma poça. Trocar o piso, pintar a parede e comprar um rodo melhor não adianta se a goteira está no **teto**. Antes de gastar, olhe para cima **enquanto chove**. Medir é olhar para cima.

```animacao
goteira-no-teto-vuejs
```

## Meça

| Pergunta | Onde olhar |
| --- | --- |
| Demora a abrir? | Lighthouse, no navegador, com `npm run build` e `npm run preview` |
| Trava ao usar? | Aba *Performance* do navegador |
| Qual componente redesenha? | Vue DevTools, na linha do tempo |

> [!nao] Medir em desenvolvimento
>
> O `npm run dev` carrega avisos, conferências e centenas de arquivos soltos. O número não vale.

## Para abrir mais rápido

1. **[Rotas sob demanda](/conceitos/vue-router)**: `component: () => import('./Pagina.vue')`. É o maior ganho pelo menor esforço.
2. **[Componentes assíncronos](/conceitos/componentes-assincronos-no-vue)** para o que é pesado e raro: editor, mapa, gráfico.
3. **Imagens** no tamanho certo, com `loading="lazy"` nas que ficam embaixo.
4. **Dependências**: um pacote de datas inteiro para formatar um dia? O `Intl` já vem no navegador.

## Para atualizar menos: props estáveis

Um componente só redesenha se as **props dele mudaram**. Então entregue o mínimo:

```vue ListaComSelecao.vue
<script setup lang="ts">
import { ref } from 'vue'
import LinhaDePlanta from './LinhaDePlanta.vue'

const ids = [1, 2, 3]
const ativa = ref(1)
</script>

<template>
  <LinhaDePlanta v-for="id in ids" :key="id" :id="id" :ativa="id === ativa" />
  <button @click="ativa = 2">Ativar a 2</button>
</template>
```

```vue LinhaDePlanta.vue
<script setup lang="ts">
import { onUpdated } from 'vue'
import { redesenhos } from './contagem'

const { id } = defineProps<{ id: number; ativa: boolean }>()
onUpdated(() => redesenhos.push(id))
</script>

<template>
  <p :class="{ ativa }">Planta {{ id }}</p>
</template>
```

```ts contagem.ts
export const redesenhos: number[] = []
```

Ao ativar a 2, só as linhas **1 e 2** redesenham. Se cada linha recebesse `:ativa-id="ativa"` e comparasse por dentro, a prop mudaria em **todas**, e as três redesenhariam.

## Contas no lugar certo

> [!nao] Função no template
>
> `{{ filtrar(plantas) }}` roda a cada redesenho, por qualquer motivo.

> [!sim] Computed
>
> `filtradas` só refaz a conta quando `plantas` ou o filtro mudam. Veja [computed](/conceitos/computed-no-vue).

## Duas diretivas para casos raros

- **`v-once`**: desenha uma vez e nunca mais atualiza aquele trecho.
- **`v-memo="[a, b]"`**: pula o trecho enquanto `a` e `b` forem iguais. Serve em [listas enormes](/conceitos/listas-grandes-no-vue).

Com a lista de dependências errada, a tela fica **desatualizada**. Use só depois de medir.

## Dados grandes que você só exibe

Um `ref` com dez mil objetos prepara a [reatividade](/conceitos/como-a-reatividade-funciona) de cada um conforme são lidos. Se você troca a lista inteira de uma vez, o [`shallowRef`](/conceitos/reatividade-rasa-no-vue) basta.

## Quem causou o redesenho?

Em desenvolvimento, `onRenderTriggered((evento) => console.log(evento.key, evento.type))` conta qual dado mudou e provocou o redesenho daquele componente.

> [!atencao] Componentes demais numa lista
>
> Cada componente tem um custo. Numa lista de mil linhas, um componente a mais por linha são **mil** a mais. Ali vale escrever a marcação direto.
