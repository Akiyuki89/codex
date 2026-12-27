> [!definicao]
>
> Uma **guarda de rota** é uma função que roda **antes de cada navegação** e decide: deixa passar, manda para outro lugar ou cancela.

> [!analogia] O segurança da festa
>
> Na porta, ele confere a lista. Tem nome? **Entra**. Não tem? “O cadastro é **ali**.” A festa já lotou? **Volta**. Repare que ele guarda a **porta**. O cofre, no escritório, tem fechadura própria.

```animacao
porta-da-festa-vuejs
```

## Exigir login

```ts router.ts
import { createMemoryHistory, createRouter } from 'vue-router'
import { sessao } from './sessao'
import PaginaSimples from './PaginaSimples.vue'

export const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', name: 'inicio', component: PaginaSimples },
    { path: '/entrar', name: 'entrar', component: PaginaSimples },
    { path: '/pedidos', name: 'pedidos', component: PaginaSimples, meta: { exigeLogin: true } },
  ],
})

router.beforeEach((para) => {
  if (para.meta.exigeLogin && !sessao.usuario) {
    return { name: 'entrar', query: { voltar: para.fullPath } }
  }
})
```

```ts sessao.ts
import { reactive } from 'vue'

export const sessao = reactive({ usuario: null as string | null })
```

```vue PaginaSimples.vue
<template>
  <h1>{{ $route.name }}</h1>
</template>
```

Quem não entrou e abre `/pedidos` vai parar em `/entrar?voltar=/pedidos`. Depois do login, `router.replace(voltar)` leva a pessoa aonde ela queria. O exemplo usa `createMemoryHistory`, próprio para testes. No seu projeto, fica o `createWebHistory`.

## As respostas possíveis

| A função devolve | Acontece |
| --- | --- |
| Nada, ou `true` | A navegação segue |
| Uma rota | A pessoa é levada para lá |
| `false` | Nada muda, ela fica onde está |

Em código antigo há um terceiro parâmetro, `next()`. Ele está **em desuso**, e o Vue Router 5 avisa no console. Devolver o valor é mais curto e não corre o risco de ser chamado duas vezes.

A função pode ser `async`. O Router espera, mas a pessoa também: evite uma ida ao servidor a cada clique.

## Dar tipo ao meta

```ts tipos-da-rota.ts
import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    exigeLogin?: boolean
    titulo?: string
  }
}
```

Agora `meta: { exigelogin: true }`, com a letra errada, vira erro no editor.

## Guardas em outros lugares

| Onde | Para |
| --- | --- |
| `router.beforeEach` | Regras gerais, como login |
| `beforeEnter`, na rota | Regra de uma rota só |
| `onBeforeRouteLeave`, no componente | Impedir a **saída** |
| `router.afterEach` | Depois da troca: título da aba, estatística |

## “Você tem alterações não salvas”

```vue EditarPlanta.vue
<script setup lang="ts">
import { ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

const nome = ref('Jiboia')
const alterado = ref(false)

onBeforeRouteLeave(() => {
  if (alterado.value && !window.confirm('Sair sem salvar?')) return false
})
</script>

<template>
  <input v-model="nome" aria-label="Nome" @input="alterado = true" />
</template>
```

Isso cobre as trocas **dentro** do site. Fechar a aba é outro evento, o `beforeunload` do navegador.

> [!nao] Achar que isso protege os dados
>
> O código do site está no computador da pessoa, e ela pode mudar `sessao.usuario` no console. A guarda evita uma tela vazia. Quem nega os pedidos de outra pessoa é o **servidor**, em cada resposta. Veja [segurança](/conceitos/seguranca-no-vue).

> [!atencao] Redirecionamento sem fim
>
> Se a rota `entrar` também exigir login, a guarda manda para `entrar`, que manda para `entrar`… O Router percebe e interrompe com um erro. Confira sempre se o destino está fora da regra.
