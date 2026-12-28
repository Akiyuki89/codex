> [!definicao]
>
> Guardar **filtros na URL** é escrever as escolhas da pessoa depois do `?`, como em `/plantas?busca=cacto&pagina=2`. O endereço vira a **memória** da tela.

> [!analogia] O marcador de livro
>
> Se você só decora a página, uma distração apaga tudo. Com o **marcador**, você fecha o livro, empresta para um amigo, e ele abre **exatamente ali**. A query string é o marcador da sua tela.

```animacao
marcador-de-livro-vuejs
```

## O campo ligado ao endereço

```vue BuscaDePlantas.vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const plantas = ['Jiboia', 'Cacto', 'Cacto-estrela', 'Samambaia']

const route = useRoute()
const router = useRouter()

const busca = computed({
  get: () => (typeof route.query.busca === 'string' ? route.query.busca : ''),
  set: (valor) => {
    router.replace({ query: { ...route.query, busca: valor || undefined } })
  },
})

const achadas = computed(() =>
  plantas.filter((p) => p.toLowerCase().includes(busca.value.toLowerCase())),
)
</script>

<template>
  <input v-model="busca" type="search" aria-label="Buscar planta" />
  <ul>
    <li v-for="planta in achadas" :key="planta">{{ planta }}</li>
  </ul>
</template>
```

Quem digita “cacto” vê o endereço virar `?busca=cacto`. Quem abre esse link vê o campo já preenchido e a lista filtrada.

Não existe um `ref` guardando a busca. A **URL é a dona** do dado, e o [computed com get e set](/conceitos/computed-no-vue) faz a ponte. Dois donos para o mesmo dado sempre acabam discordando.

## Detalhes do código

- **`...route.query`** mantém os outros filtros. Sem isso, buscar apagaria a página.
- **`valor || undefined`** tira a chave do endereço quando o campo fica vazio.
- **`replace`** não enche o histórico. Com `push`, cada letra seria uma parada no botão Voltar.

| Mudança | Use |
| --- | --- |
| Texto digitado | `replace` |
| Trocar de página ou de categoria | `push`, para o Voltar funcionar |

## Desconfie do que vem de lá

Qualquer pessoa pode editar o endereço. `?pagina=abacaxi` existe:

```ts pagina.ts
export function lerPagina(valor: unknown): number {
  const numero = Number(valor)
  return Number.isInteger(numero) && numero > 0 ? numero : 1
}
```

O valor também pode ser uma **lista**, em `?luz=sol&luz=sombra`, ou `null`, em `?luz`. Por isso o `get` do exemplo confere se é texto.

## O que pôr na URL

> [!sim] Vai
>
> Busca, filtros, ordem, página, aba aberta: tudo o que faz sentido **mandar para alguém**.

> [!nao] Não vai
>
> Senha, token, dado pessoal. O endereço fica no histórico, nos registros do servidor e nas mensagens de quem compartilhou.

> [!nao] Não precisa
>
> Se o menu está aberto, o que está sendo digitado num formulário.

> [!atencao] A navegação leva um instante
>
> O `replace` é assíncrono: logo depois da chamada, `route.query` ainda tem o valor antigo. Em digitação muito rápida ou com tela pesada, guarde o texto num `ref` e escreva na URL com uma [pausa](/conceitos/composables-flexiveis).
