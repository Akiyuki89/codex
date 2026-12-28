> [!definicao]
>
> Um formulário completo tem **três partes**: os **campos**, ligados a um objeto; o **envio**, com um só ponto de entrada; e o **estado** do envio, para a pessoa saber o que está acontecendo.

> [!analogia] O balcão dos correios
>
> Você preenche o formulário, entrega no balcão e recebe um sinal: “**um momento**”, depois “**foi**” ou “**faltou o CEP**”. Se o atendente ficasse mudo, você entregaria o pacote três vezes. A tela também precisa dizer algo em cada momento.

```animacao
balcao-dos-correios-vuejs
```

## O código

```vue FormularioDeContato.vue
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { enviarContato } from './api'

const vazio = () => ({ nome: '', email: '', mensagem: '' })

const campos = reactive(vazio())
const estado = ref<'parado' | 'enviando' | 'enviado' | 'erro'>('parado')

const podeEnviar = computed(() => campos.nome !== '' && estado.value !== 'enviando')

async function enviar() {
  estado.value = 'enviando'
  try {
    await enviarContato({ ...campos })
    Object.assign(campos, vazio())
    estado.value = 'enviado'
  } catch {
    estado.value = 'erro'
  }
}
</script>

<template>
  <form @submit.prevent="enviar">
    <label>Nome <input v-model.trim="campos.nome" name="nome" required /></label>
    <label>E-mail <input v-model.trim="campos.email" name="email" type="email" required /></label>
    <label>Mensagem <textarea v-model="campos.mensagem" name="mensagem"></textarea></label>

    <button :disabled="!podeEnviar">
      {{ estado === 'enviando' ? 'Enviando…' : 'Enviar' }}
    </button>

    <p role="status">
      <template v-if="estado === 'enviado'">Recebemos sua mensagem.</template>
      <template v-else-if="estado === 'erro'">Não foi possível enviar. Tente de novo.</template>
    </p>
  </form>
</template>
```

```ts api.ts
export interface Contato {
  nome: string
  email: string
  mensagem: string
}

export async function enviarContato(contato: Contato) {
  const resposta = await fetch('/api/contato', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contato),
  })
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
}
```

## Passo a passo

**Do Enter à resposta**

```fluxo
A pessoa aperta Enter ou clica em Enviar
O navegador confere required e type="email"
O submit.prevent chama enviar()
O estado vira enviando, e o botão desliga
A resposta chega: enviado ou erro
```

- **`vazio()`** é uma função. Cada chamada cria um objeto novo, que serve para começar e para limpar.
- **`Object.assign`** copia os valores vazios **para dentro** do objeto reativo. Trocar o objeto quebraria a [ligação](/conceitos/reactive-no-vue).
- **`{ ...campos }`** manda uma cópia simples, sem o vigia do Vue.
- **`role="status"`** faz o leitor de tela anunciar o resultado.

## Um estado, não três booleanos

> [!nao] enviando, enviado e deuErro separados
>
> Três booleanos permitem combinações impossíveis, como “enviando” **e** “deu erro” ao mesmo tempo. Um dia alguém esquece de desligar um.

> [!sim] Um ref com nomes
>
> `'parado' | 'enviando' | 'enviado' | 'erro'` só pode ser uma coisa por vez.

## Se der erro, não apague

Repare que os campos só são limpos **depois** do sucesso. Perder um texto longo por causa de uma falha de rede é das piores experiências que um site oferece.

## O submit fica no form

Com `@click` no botão, o Enter dentro do campo não envia, e a checagem do navegador é ignorada. Com `@submit.prevent` no `<form>`, os dois caminhos funcionam.

> [!atencao] Botões que enviam sem querer
>
> Dentro de um `<form>`, todo `<button>` **envia** por padrão. Num botão de “mostrar senha” ou “adicionar linha”, escreva `type="button"`.
