> [!definicao]
>
> Um campo de arquivo é de **mão única**: a pessoa escolhe e o seu código **recebe**. Por isso ele não usa `v-model`, e sim o evento **`@change`**.

> [!analogia] A caixa de correio de vidro
>
> O carteiro só **deixa** cartas ali. Você não consegue mandar uma carta aparecer dentro dela. Mas o vidro permite **espiar** antes de abrir, e isso é a prévia. Terminou de olhar, feche a tampa, que a chuva estraga.

```animacao
caixa-de-vidro-vuejs
```

## Escolher e mostrar a prévia

```vue EnviarFoto.vue
<script setup lang="ts">
import { onUnmounted, ref } from 'vue'

const LIMITE = 2 * 1024 * 1024

const foto = ref<File | null>(null)
const previa = ref('')
const erro = ref('')

function soltarPrevia() {
  if (previa.value) URL.revokeObjectURL(previa.value)
  previa.value = ''
}

function escolher(evento: Event) {
  const arquivo = (evento.target as HTMLInputElement).files?.[0]
  soltarPrevia()
  foto.value = null
  erro.value = ''
  if (!arquivo) return

  if (!arquivo.type.startsWith('image/')) {
    erro.value = 'Escolha uma imagem.'
  } else if (arquivo.size > LIMITE) {
    erro.value = 'A imagem passa de 2 MB.'
  } else {
    foto.value = arquivo
    previa.value = URL.createObjectURL(arquivo)
  }
}

onUnmounted(soltarPrevia)
</script>

<template>
  <label>
    Foto da planta
    <input type="file" accept="image/*" @change="escolher" />
  </label>
  <p v-if="erro" role="alert">{{ erro }}</p>
  <figure v-if="foto">
    <img :src="previa" alt="Prévia da foto escolhida" />
    <figcaption>{{ foto.name }}</figcaption>
  </figure>
</template>
```

- **`accept`** filtra a janela de escolha, mas a pessoa pode burlar. Confira o tipo no código também.
- **`URL.createObjectURL`** cria um endereço temporário para mostrar a imagem sem enviá-la.
- **`URL.revokeObjectURL`** libera a memória. Sem isso, cada foto trocada continua ocupando espaço até a aba fechar.

## Mandar para o servidor

Arquivo não cabe em JSON. Use `FormData`, que monta o pacote no formato de formulário:

```ts enviar.ts
export async function enviarFoto(foto: File, planta: string) {
  const dados = new FormData()
  dados.append('planta', planta)
  dados.append('foto', foto)

  const resposta = await fetch('/api/fotos', { method: 'POST', body: dados })
  if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`)
}
```

> [!nao] Escrever o Content-Type à mão
>
> Com `FormData`, o navegador define o cabeçalho e inclui nele uma marca que separa os pedaços. Se você escrever `multipart/form-data` por conta própria, a marca some e o servidor não entende nada.

## Vários arquivos

Ponha `multiple` no campo e percorra a lista: `Array.from(campo.files ?? [])`. Dê a cada prévia o próprio endereço e libere todos no fim.

## Escolher o mesmo arquivo de novo

Se a pessoa remove a foto e escolhe **a mesma**, o `change` não dispara, porque para o navegador nada mudou. Zere o campo ao remover: `campo.value = ''`, com uma [ref de template](/conceitos/refs-de-template-no-vue).

> [!atencao] A checagem da tela é cortesia
>
> O tipo informado pelo navegador sai da extensão do nome. Um programa renomeado para `foto.png` passa. O servidor precisa conferir o conteúdo e o tamanho de novo.
