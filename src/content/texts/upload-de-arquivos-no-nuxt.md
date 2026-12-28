> [!definicao]
>
> Um arquivo não cabe em JSON. Ele viaja em um formato de várias partes, o **multipart**, que o navegador monta com `FormData`. Na rota, `event.req.formData()` abre o pacote.

> [!analogia] O balcão de encomendas
>
> A caixa chega. Antes de levar para dentro, alguém **pesa, olha o que é e cola uma etiqueta nova**. Se a pousada aceitasse qualquer caixa com o nome que veio escrito, um dia chegaria uma etiquetada "chave do cofre", e alguém a guardaria no lugar da chave verdadeira.

```animacao
balcao-de-encomendas-nuxtjs
```

## O formulário

A escolha do arquivo e a prévia estão em [upload no Vue](/conceitos/upload-de-arquivos-no-vue). Aqui interessa o envio:

```vue app/pages/index.vue
<script setup lang="ts">
const resposta = ref('')

async function enviar(e: Event) {
  const dados = new FormData(e.target as HTMLFormElement)
  try {
    const r = await $fetch('/api/fotos', { method: 'POST', body: dados })
    resposta.value = `Foto guardada: ${r.bytes} bytes`
  } catch {
    resposta.value = 'A foto não foi aceita'
  }
}
</script>

<template>
  <form @submit.prevent="enviar">
    <label>Foto do quarto <input type="file" name="foto" accept="image/png,image/jpeg" required></label>
    <button>Enviar</button>
  </form>
  <p role="status">{{ resposta }}</p>
</template>
```

Não escreva o cabeçalho `content-type`. O navegador coloca o certo, com a marca que separa as partes.

## A rota

```ts server/api/fotos.post.ts
import { mkdir, writeFile } from 'node:fs/promises'
import { createError, defineHandler, setResponseStatus } from 'nuxt/server'

const PASTA = '.data/fotos'
const LIMITE = 2 * 1024 * 1024 // 2 MB

function extensao(b: Uint8Array) {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png'
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
}

export default defineHandler(async (event) => {
  if (Number(event.req.headers.get('content-length')) > LIMITE + 10_000) {
    throw createError({ status: 413, statusText: 'Payload Too Large' })
  }

  const foto = (await event.req.formData()).get('foto')
  if (!(foto instanceof File) || foto.size === 0) {
    throw createError({ status: 400, message: 'Envie uma foto' })
  }
  if (foto.size > LIMITE) throw createError({ status: 413, statusText: 'Payload Too Large' })

  const bytes = new Uint8Array(await foto.arrayBuffer())
  const ext = extensao(bytes)
  if (!ext) throw createError({ status: 415, message: 'Só PNG ou JPEG' })

  const nome = `${crypto.randomUUID()}.${ext}`
  await mkdir(PASTA, { recursive: true })
  await writeFile(`${PASTA}/${nome}`, bytes)

  setResponseStatus(event, 201)
  return { nome, bytes: foto.size }
})
```

```bash
printf '\211PNG\r\n\032\nresto' > /tmp/mar.png
echo 'nao sou foto' > /tmp/falsa.png
curl -s -o /dev/null -w '%{http_code}\n' -F 'foto=@/tmp/mar.png' http://localhost:3000/api/fotos
curl -s -o /dev/null -w '%{http_code}\n' -F 'foto=@/tmp/falsa.png' http://localhost:3000/api/fotos
```

```text Resposta
201
415
```

O segundo arquivo se chama `.png`, mas não é. A rota olhou os **primeiros bytes**, que identificam o formato.

## Quatro conferências

> [!sim] Tamanho
>
> Um arquivo de 5 GB enche a memória. Ponha também um limite no proxy, que barra antes de chegar ao Node.

> [!sim] Tipo real
>
> A extensão e o `type` são ditos por quem envia. Os bytes não mentem com a mesma facilidade.

> [!sim] Nome novo
>
> Um nome como `../../server.js` poderia escrever fora da pasta. Um código aleatório resolve.

> [!sim] Quem envia
>
> Exija [login](/conceitos/proteger-rotas-no-nuxt). Upload aberto vira depósito de arquivos de estranhos.

## Onde guardar

> [!nao] Não em public
>
> Depois do build, o Nuxt só serve o que já estava lá. Arquivos novos podem não aparecer.

> [!nao] Nem sempre no disco
>
> Em funções na nuvem, o disco some. Com duas máquinas, a foto fica em uma só.

Em produção, o comum é um **serviço de armazenamento**, como o [S3](https://docs.aws.amazon.com/pt_br/s3/) ou compatível. Para arquivos grandes, a rota cria um endereço temporário assinado, e o navegador envia direto para lá, sem passar pelo seu servidor.
