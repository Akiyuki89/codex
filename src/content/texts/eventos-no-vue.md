> [!definicao]
>
> **`v-on`** escuta um **evento** (um clique, uma tecla, um envio) e executa código seu. A forma curta é o **arroba**: `@click="regar"`.

> [!analogia] A campainha
>
> A campainha não faz nada sozinha. Alguém **aperta** (o evento), e dentro da casa há um **combinado**: quem está mais perto atende. O `@click` é o fio que liga o botão da porta ao combinado de dentro.

```animacao
fio-da-campainha-vuejs
```

## Dois jeitos de responder

```vue RegarPlanta.vue
<script setup lang="ts">
import { ref } from 'vue'

const regas = ref(0)

function zerar() {
  regas.value = 0
}
</script>

<template>
  <button @click="regas++">Regar ({{ regas }})</button>
  <button @click="zerar">Zerar</button>
</template>
```

- **Comando curto**, direto no template: `regas++`.
- **Nome de uma função**, para qualquer coisa maior: `zerar`.

No script é `regas.value`. No template, o Vue abre o ref, e basta `regas`.

## Passar um argumento

Escreva a chamada com parênteses. Ela **não** roda na hora: o Vue a guarda para o clique.

```vue EscolherPlanta.vue
<script setup lang="ts">
import { ref } from 'vue'

const plantas = ['Jiboia', 'Cacto']
const escolhida = ref('nenhuma')

function escolher(nome: string) {
  escolhida.value = nome
}
</script>

<template>
  <button v-for="p in plantas" :key="p" @click="escolher(p)">{{ p }}</button>
  <p>Escolhida: {{ escolhida }}</p>
</template>
```

## O objeto do evento

O navegador manda junto um objeto com os detalhes: onde foi o clique, qual tecla, qual elemento.

```vue PosicaoDoClique.vue
<script setup lang="ts">
import { ref } from 'vue'

const texto = ref('')

function marcar(evento: MouseEvent) {
  texto.value = `x: ${evento.clientX}`
}

function marcarCom(nome: string, evento: MouseEvent) {
  texto.value = `${nome} em x: ${evento.clientX}`
}
</script>

<template>
  <button @click="marcar">Só o evento</button>
  <button @click="marcarCom('vaso', $event)">Com argumento</button>
  <p>{{ texto }}</p>
</template>
```

- Só o nome da função: o evento chega **sozinho**, como primeiro argumento.
- Com parênteses: passe **`$event`** você mesmo, onde quiser.

## Os eventos mais usados

| Evento | Quando acontece |
| --- | --- |
| `@click` | Clique, toque ou Enter num botão |
| `@input` | A cada letra digitada |
| `@change` | Ao confirmar uma escolha |
| `@submit` | Ao enviar o formulário |
| `@keydown` | Ao apertar uma tecla |
| `@focus` e `@blur` | Ao entrar no campo e ao sair dele |

Os nomes são os mesmos do navegador, sem o “on”. Para campos, o [v-model](/conceitos/v-model) costuma poupar o `@input`.

## Mais de uma ação

Separe com ponto e vírgula: `@click="fechar(); avisar()"`. Se passar de duas, crie uma função que chame as outras.

> [!nao] Clique numa div
>
> `<div @click="comprar">` não recebe foco e não responde ao teclado. Use `<button>`, que já faz tudo isso. Veja [acessibilidade](/conceitos/acessibilidade-no-vue).

> [!atencao] Eventos de componentes
>
> Um componente seu também pode avisar o pai, com nomes que você inventa: `<CartaoPlanta @comprar="adicionar" />`. É o assunto de [emits](/conceitos/emits-no-vue).
