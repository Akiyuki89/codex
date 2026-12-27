> [!definicao]
>
> Há duas formas de navegar: o componente **`<RouterLink>`**, para links que a pessoa clica, e o método **`router.push()`**, quando é o **código** que decide a hora.

> [!analogia] O metrô
>
> Na estação há **placas**: você lê e escolhe para onde ir. Mas quando uma linha é interditada, o **condutor** avisa e leva todos para outra. O `<RouterLink>` é a placa. O `router.push()` é o condutor.

```animacao
placa-e-condutor-vuejs
```

## Links

```vue MenuDaLoja.vue
<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <nav aria-label="Principal">
    <RouterLink to="/">Início</RouterLink>
    <RouterLink :to="{ name: 'plantas' }">Plantas</RouterLink>
    <RouterLink :to="{ name: 'planta', params: { id: 7 } }">Jiboia</RouterLink>
    <RouterLink :to="{ name: 'plantas', query: { luz: 'sombra' } }">De sombra</RouterLink>
  </nav>
</template>
```

O resultado são links comuns, com `href` de verdade:

```html Endereços
<a href="/">Início</a>
<a href="/plantas">Plantas</a>
<a href="/plantas/7">Jiboia</a>
<a href="/plantas?luz=sombra">De sombra</a>
```

Por isso o clique do meio abre outra aba, e os leitores de tela reconhecem um link.

**Navegar pelo nome** compensa: se um dia `/plantas` virar `/catalogo`, você muda a lista de rotas e mais nada.

## O link da página atual

O Router põe classes sozinho:

| Classe | Quando |
| --- | --- |
| `router-link-active` | A página atual é essa **ou uma filha** dela |
| `router-link-exact-active` | É **exatamente** essa. O link ganha também `aria-current="page"` |

Basta estilizar: `.router-link-exact-active { font-weight: bold; }`.

## Pelo código

```vue NovaPlanta.vue
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { salvarPlanta } from './api'

const router = useRouter()
const nome = ref('')

async function salvar() {
  const { id } = await salvarPlanta(nome.value)
  await router.push({ name: 'planta', params: { id } })
}
</script>

<template>
  <form @submit.prevent="salvar">
    <input v-model="nome" aria-label="Nome" />
    <button>Salvar</button>
  </form>
</template>
```

| Método | Faz | Botão Voltar |
| --- | --- | --- |
| `router.push(x)` | Vai para x | Volta para a página de antes |
| `router.replace(x)` | Troca a atual por x | **Pula** a página trocada |
| `router.back()` | Volta uma | |
| `router.go(-2)` | Volta duas | |

Use `replace` depois do login: ninguém quer apertar Voltar e cair de novo na tela de senha.

## params e query

- **params** fazem parte do caminho: `/plantas/7`. Dizem **qual** coisa. Veja [rotas dinâmicas](/conceitos/rotas-dinamicas-no-vue).
- **query** vem depois do `?`: `/plantas?luz=sombra`. Diz **como** mostrar. Veja [filtros na URL](/conceitos/filtros-na-url-com-vue).

> [!nao] params com path
>
> Em `router.push({ path: '/plantas', params: { id: 7 } })`, os `params` são **ignorados**. Com `params`, use `name`.

> [!nao] Botão que navega
>
> `<button @click="router.push('/plantas')">` não abre em outra aba nem tem endereço para copiar. Se a pessoa clica **para ir a algum lugar**, é um link.

> [!atencao] Links para fora
>
> O `<RouterLink>` é só para endereços do próprio projeto. Para outro site, use `<a href="https://…">`.
