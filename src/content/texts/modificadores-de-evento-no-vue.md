> [!definicao]
>
> Um **modificador** é uma palavra ligada ao evento por um ponto, como em `@submit.prevent`. Ele resolve um pedido comum **sem** poluir a sua função.

> [!analogia] O recado no interfone
>
> Você deixa instruções na portaria: “**não deixe subir**”, “**só se for o João**”, “**avise uma vez só**”. O porteiro filtra antes de tocar no seu apartamento. A sua função é o apartamento: ela só é chamada quando já vale a pena.

```animacao
recado-na-portaria-vuejs
```

## O mais usado: .prevent

Ao enviar um [formulário](/conceitos/action-de-formulario), o navegador recarrega a página. Quase sempre você não quer isso:

```vue AssinarNovidades.vue
<script setup lang="ts">
import { ref } from 'vue'

const email = ref('')
const enviado = ref(false)

function enviar() {
  enviado.value = true
}
</script>

<template>
  <form @submit.prevent="enviar">
    <input v-model="email" type="email" aria-label="E-mail" />
    <button>Assinar</button>
  </form>
  <p v-if="enviado">Obrigado, {{ email }}!</p>
</template>
```

O `.prevent` faz o papel de `evento.preventDefault()`. A função `enviar` fica só com a regra da loja.

## Os modificadores de evento

| Modificador | O que pede |
| --- | --- |
| `.prevent` | Não faça o que você faria por padrão |
| `.stop` | Não deixe o evento [subir](/conceitos/propagacao-de-eventos) para o elemento de fora |
| `.self` | Só valha se o clique foi **neste** elemento, não num filho |
| `.once` | Atenda uma vez e depois se cale |
| `.capture` | Atenda antes dos elementos de dentro |
| `.passive` | Prometo não impedir a rolagem |

## Fechar ao clicar fora

O fundo escuro de uma janela deve fechá-la, mas o clique **dentro** da caixa não:

```vue JanelaDeAviso.vue
<script setup lang="ts">
import { ref } from 'vue'

const aberta = ref(true)
</script>

<template>
  <div v-if="aberta" class="fundo" @click.self="aberta = false">
    <div class="caixa">Sua planta foi reservada.</div>
  </div>
</template>
```

O clique na `caixa` sobe até o `fundo`, mas o `.self` percebe que a origem é outra e não faz nada.

## Teclas

```vue BuscaRapida.vue
<script setup lang="ts">
import { ref } from 'vue'

const termo = ref('')
const resultado = ref('')

function buscar() {
  resultado.value = `Buscando ${termo.value}`
}
</script>

<template>
  <input
    v-model="termo"
    aria-label="Buscar planta"
    @keydown.enter="buscar"
    @keydown.esc="termo = ''"
  />
  <p>{{ resultado }}</p>
</template>
```

Há nomes prontos: `.enter`, `.tab`, `.delete` (vale também para Backspace), `.esc`, `.space`, `.up`, `.down`, `.left` e `.right`. Para as outras, use o nome da tecla com hífen: `.page-down`.

## Combinações

Junte com `.ctrl`, `.alt`, `.shift` ou `.meta` (a tecla Command do Mac):

- `@keydown.ctrl.s.prevent="salvar"` chama no **Ctrl+S** e impede o navegador de salvar a página.
- `@click.ctrl="abrirEmOutraAba"` chama no clique com Ctrl apertado.

O `.exact` recusa teclas a mais: `@click.exact` só vale **sem** Ctrl, Shift ou Alt.

## A ordem importa

Os modificadores agem da esquerda para a direita. `@click.prevent.self` impede o padrão **sempre**, até nos filhos. `@click.self.prevent` só impede quando o clique foi no próprio elemento.

> [!atencao] Enter em formulário
>
> Dentro de um `<form>`, não capture o Enter campo por campo. O `@submit.prevent` já é chamado tanto pelo Enter quanto pelo botão.
