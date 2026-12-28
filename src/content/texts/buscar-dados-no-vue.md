> [!definicao]
>
> **Buscar dados** é pedir algo ao servidor e esperar. Como a resposta **demora** e **pode falhar**, a tela precisa estar pronta para cada situação, inclusive as ruins.

> [!analogia] Pedir pizza
>
> Você liga e **espera**. Pode chegar a pizza. Pode vir a ligação “**acabou o gás**”. Pode ser que não haja nenhum sabor hoje. Quem só planejou a chegada fica olhando para a porta, sem saber o que houve.

```animacao
esperando-a-pizza-vuejs
```

## As quatro telas

```vue ListaDoCatalogo.vue
<script setup lang="ts">
import { ref } from 'vue'

interface Planta {
  id: number
  nome: string
}

const plantas = ref<Planta[]>([])
const estado = ref<'carregando' | 'erro' | 'pronto'>('carregando')

async function carregar() {
  estado.value = 'carregando'
  try {
    const resposta = await fetch('/api/plantas')
    if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
    plantas.value = await resposta.json()
    estado.value = 'pronto'
  } catch {
    estado.value = 'erro'
  }
}

void carregar()
</script>

<template>
  <p v-if="estado === 'carregando'" role="status">Carregando plantas…</p>
  <div v-else-if="estado === 'erro'" role="alert">
    <p>Não foi possível carregar.</p>
    <button @click="carregar">Tentar de novo</button>
  </div>
  <p v-else-if="plantas.length === 0">Nenhuma planta cadastrada.</p>
  <ul v-else>
    <li v-for="planta in plantas" :key="planta.id">{{ planta.nome }}</li>
  </ul>
</template>
```

1. **Espera**: a pessoa sabe que algo está vindo.
2. **Erro**: ela sabe o que houve e tem um botão.
3. **Vazio**: não é erro, e merece uma frase.
4. **Dados**.

Repare em `resposta.ok`. O [fetch](/conceitos/buscando-dados-com-fetch) só reclama quando a **rede** falha. Um 404 ou 500 chega como uma resposta normal, e cabe a você conferir.

## Onde chamar

Direto no `<script setup>`, como acima. O `onMounted` também funciona, só que começa um pouco depois. O `void` avisa que você sabe que a função é assíncrona e não vai esperar.

## Quando depende de um valor

Se a busca usa um `id` que muda, ela precisa ser **refeita**:

```vue DetalheDoCatalogo.vue
<script setup lang="ts">
import { onWatcherCleanup, ref, watch } from 'vue'

const { id } = defineProps<{ id: number }>()

const nome = ref('')

watch(
  () => id,
  async (atual) => {
    const controle = new AbortController()
    onWatcherCleanup(() => controle.abort())

    try {
      const resposta = await fetch(`/api/plantas/${atual}`, { signal: controle.signal })
      if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
      nome.value = (await resposta.json()).nome
    } catch (erro) {
      if (!controle.signal.aborted) throw erro
    }
  },
  { immediate: true },
)
</script>

<template>
  <h2>{{ nome }}</h2>
</template>
```

O `immediate: true` faz a primeira busca. A limpeza resolve o próximo problema.

## A corrida

A pessoa clica na planta 1 e logo na 2. São duas buscas, e **nada garante a ordem de chegada**:

**Sem proteção**

```fluxo
Pede a planta 1, que demora
Pede a planta 2, que chega logo
A tela mostra a 2, certo
A 1 finalmente chega
A tela mostra a 1, com o endereço da 2
```

O `AbortController` **cancela** a busca anterior quando uma nova começa. Resposta cancelada não escreve na tela.

## Separe a busca da tela

> [!sim] Um arquivo de API
>
> `buscarPlantas()` em `src/api/plantas.ts`. O componente não sabe endereço nem formato, e o teste troca o arquivo inteiro.

> [!nao] fetch espalhado
>
> O mesmo endereço em oito componentes. Um dia ele muda.

Copiar esse código em cada tela cansa. O próximo passo é um [composable de busca](/conceitos/composable-de-busca-no-vue) e, em projetos maiores, o [TanStack Query](/conceitos/tanstack-query-no-vue).

> [!atencao] Espera muito curta
>
> Se a resposta chega num piscar de olhos, o “Carregando…” aparece e some, e isso incomoda. Mostrar a espera só depois de uns 200 ms deixa a tela mais calma.
