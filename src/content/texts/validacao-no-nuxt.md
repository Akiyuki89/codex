> [!definicao]
>
> **Validar** é conferir se os dados têm a forma esperada antes de usá-los. Você descreve a forma em um **esquema**, e `readValidatedBody` recusa sozinho o que não bate, com status 400.

> [!analogia] A ficha na recepção
>
> Falta a data de nascimento? O recepcionista devolve a ficha **antes** de entregar a chave, e aponta o campo. Pedir por favor no site ajuda, mas quem garante é a conferência no balcão, porque ninguém é obrigado a passar pelo site.

```animacao
ficha-na-recepcao-nuxtjs
```

## O formulário não protege

Um campo com `required` impede o erro distraído. Mas qualquer pessoa pode chamar a API direto, com o `curl`, sem ver o formulário. Por isso a conferência que vale é a do **servidor**.

## Um esquema para os dois lados

O exemplo usa o [Zod](/conceitos/validacao-de-formularios-com-zod):

```bash
npm install zod
```

```ts shared/utils/esquemaReserva.ts
import { z } from 'zod'

export const esquemaReserva = z.object({
  nome: z.string().trim().min(2, 'Informe o nome'),
  noites: z.coerce.number().int().min(1, 'Mínimo de 1 noite').max(30, 'Máximo de 30 noites'),
})

export type NovaReserva = z.infer<typeof esquemaReserva>
```

Na [pasta shared](/conceitos/pasta-shared-no-nuxt), o esquema chega sozinho à página e à API.

```ts server/api/reservas.post.ts
import { defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server'

export default defineHandler(async (event) => {
  const reserva = await readValidatedBody(event, esquemaReserva)
  setResponseStatus(event, 201)
  return { criada: reserva }
})
```

Depois dessa linha, `reserva.noites` é um número entre 1 e 30, e o TypeScript sabe disso.

## Certo e errado

```bash
curl -s -w '\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"nome":" Ana ","noites":"3","admin":true}'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"nome":"A","noites":0}'
```

```text Resposta
{"criada":{"nome":"Ana","noites":3}}
400
```

Repare no primeiro caso: os espaços sumiram, o texto `"3"` virou número, e o campo `admin`, que não está no esquema, foi **descartado**. Nunca grave o corpo cru no banco: alguém pode mandar um campo a mais.

## Mostrar os erros no formulário

A resposta 400 traz `data.issues`, uma lista com o campo e a mensagem:

```vue app/pages/index.vue
<script setup lang="ts">
interface Falha { data?: { issues?: { path: string[], message: string }[] } }

const form = reactive({ nome: '', noites: 1 })
const erros = ref<Record<string, string>>({})
const pronto = ref(false)

async function enviar() {
  erros.value = {}
  try {
    await $fetch('/api/reservas', { method: 'POST', body: form })
    pronto.value = true
  } catch (e) {
    const corpo = (e as { data?: Falha }).data
    for (const i of corpo?.data?.issues ?? []) erros.value[String(i.path[0])] = i.message
  }
}
</script>

<template>
  <form novalidate @submit.prevent="enviar">
    <label>Nome <input v-model="form.nome"></label>
    <p v-if="erros.nome" role="alert">{{ erros.nome }}</p>
    <label>Noites <input v-model="form.noites" type="number"></label>
    <p v-if="erros.noites" role="alert">{{ erros.noites }}</p>
    <button>Reservar</button>
  </form>
  <p v-if="pronto">Reserva feita</p>
</template>
```

> [!sim] Dois data
>
> O primeiro é o corpo da resposta. O segundo é o campo `data` dentro dele, onde o Nuxt põe os detalhes.

Para avisar antes do envio, chame `esquemaReserva.safeParse(form)` no próprio componente. É o mesmo esquema.

## Query e parâmetro também

```ts server/api/quartos.get.ts
import { defineHandler, getValidatedQuery } from 'nuxt/server'
import { z } from 'zod'

const filtros = z.object({
  max: z.coerce.number().positive().default(1000),
  ordem: z.enum(['preco', 'nome']).default('preco'),
})

export default defineHandler((event) => getValidatedQuery(event, filtros))
```

```bash
curl -s -w '\n' 'http://localhost:3000/api/quartos?max=400'
curl -s -o /dev/null -w '%{http_code}\n' 'http://localhost:3000/api/quartos?ordem=senha'
```

```text Resposta
{"max":400,"ordem":"preco"}
400
```

> [!atencao] Outras bibliotecas
>
> Valibot, ArkType e outras que seguem o padrão *Standard Schema* entram no mesmo lugar.

> [!nao] Forma certa não é permissão
>
> O esquema diz que `id` é um número. Não diz se aquela reserva é de quem está pedindo. Isso é [autorização](/conceitos/proteger-rotas-no-nuxt).
