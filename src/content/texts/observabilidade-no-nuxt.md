> [!definicao]
>
> **Observabilidade** é conseguir saber o que acontece dentro do site **depois de publicado**, olhando de fora: quantos pedidos chegam, quanto demoram, o que falhou e para quem.

> [!analogia] A caixa-preta do avião
>
> Ninguém fica na cabine olhando os instrumentos de todos os voos. O avião **grava tudo sozinho**. Quando algo estranho acontece, abre-se a gravação e se refaz o caminho. Sem ela, sobra o palpite.

```animacao
caixa-preta-nuxtjs
```

## Uma linha por pedido

Um [plugin do Nitro](/conceitos/plugins-do-nitro) vê todos os pedidos. Cada linha sai em JSON, para uma ferramenta conseguir filtrar:

```ts server/plugins/registro.ts
import { defineNitroPlugin } from 'nitropack/runtime'
import { setResponseHeader } from 'h3'

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('request', (event) => {
    event.context.inicio = performance.now()
    event.context.pedido = crypto.randomUUID()
    setResponseHeader(event, 'x-pedido', event.context.pedido)
  })

  nitro.hooks.hook('afterResponse', (event) => {
    console.log(JSON.stringify({
      nivel: 'info',
      pedido: event.context.pedido,
      metodo: event.method,
      caminho: event.path.split('?')[0],
      status: event.node.res.statusCode,
      ms: Math.round(performance.now() - Number(event.context.inicio)),
    }))
  })

  nitro.hooks.hook('error', (erro, { event }) => {
    console.error(JSON.stringify({
      nivel: 'erro',
      pedido: event?.context.pedido,
      metodo: event?.method,
      caminho: event?.path.split('?')[0],
      mensagem: erro.message,
    }))
  })
})
```

- `request` roda na chegada, `afterResponse` depois da resposta e `error` quando algo falha.
- Quando a rota falha, o `afterResponse` **não** roda. Por isso o gancho `error` anota o caminho também.
- O código do pedido volta no cabeçalho `x-pedido`. Quem relata o problema pode informá-lo.
- O `caminho` vai sem o que vem depois do `?`, onde às vezes há e-mail ou chave.

```ts server/api/quartos.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  return [{ id: 1, nome: 'Suíte Mar' }]
})
```

```ts server/api/falha.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  throw new Error('O banco não respondeu')
})
```

```bash
curl -s http://localhost:3000/api/quartos
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/falha
```

```text Resposta
[{"id":1,"nome":"Suíte Mar"}]500
```

No terminal do servidor aparecem linhas como estas (o código e o tempo mudam):

```text Registro
{"nivel":"info","pedido":"f0ba…","metodo":"GET","caminho":"/api/quartos","status":200,"ms":9}
{"nivel":"erro","pedido":"c283…","metodo":"GET","caminho":"/api/falha","mensagem":"O banco não respondeu"}
```

Logo depois da linha de erro, o próprio Nitro escreve a pilha completa, com o arquivo e a linha onde a falha nasceu. Para achar um pedido, procure pelo código dele.

## O que quebrou no navegador

O servidor não vê um botão que falhou no celular de alguém. Um plugin do Nuxt escuta esses erros e os manda para uma rota:

```ts app/plugins/erros.client.ts
export default defineNuxtPlugin((nuxtApp) => {
  function avisar(erro: unknown) {
    const mensagem = erro instanceof Error ? erro.message : String(erro)
    navigator.sendBeacon('/api/erros', JSON.stringify({
      mensagem: mensagem.slice(0, 300),
      pagina: location.pathname,
    }))
  }

  nuxtApp.hook('vue:error', avisar)
  nuxtApp.hook('app:error', avisar)
})
```

```ts server/api/erros.post.ts
import { z } from 'zod'
import { defineHandler, readBody, setResponseStatus } from 'nuxt/server'

const Aviso = z.object({
  mensagem: z.string().max(300),
  pagina: z.string().max(200),
})

export default defineHandler(async (event) => {
  const texto = await readBody<unknown>(event)
  const aviso = Aviso.safeParse(typeof texto === 'string' ? JSON.parse(texto) : texto)
  if (aviso.success) {
    console.error(JSON.stringify({ nivel: 'erro', origem: 'navegador', ...aviso.data }))
  }
  setResponseStatus(event, 204)
  return null
})
```

```vue app/pages/index.vue
<script setup lang="ts">
function quebrar() {
  throw new Error('O calendário não abriu')
}
</script>

<template>
  <h1>Reservas</h1>
  <button @click="quebrar">Abrir calendário</button>
</template>
```

| Gancho | Pega |
|---|---|
| `vue:error` | erro dentro de componente: clique, montagem, `watch` |
| `app:error` | erro que impede o Nuxt de começar |

> [!nao] O sendBeacon
>
> Ele envia um recado pequeno sem esperar resposta, e funciona até quando a pessoa está fechando a aba.

> [!sim] A rota é pública
>
> Qualquer um pode mandar lixo para `/api/erros`. Por isso há limite de tamanho e validação. Ponha também um [limite de pedidos](/conceitos/seguranca-no-nuxt).

## Saber se está de pé

```ts server/api/saude.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => {
  return { ok: true }
})
```

```bash
curl -s http://localhost:3000/api/saude
```

```text Resposta
{"ok":true}
```

Um serviço externo chama essa rota de minuto em minuto e avisa se ela parar. O que vale testar ali está em [health checks](/conceitos/health-checks).

## O que não vai para o log

- Senha, cookie, cabeçalho `authorization` e chave de API.
- CPF, e-mail, telefone e corpo inteiro do pedido.
- O que você não gostaria de ver aberto na tela de outra pessoa.

> [!atencao] Ferramenta pronta
>
> Serviços como o Sentry têm módulo para o Nuxt: juntam erros iguais, mostram a linha do código original e mandam alerta. Os princípios são os mesmos deste artigo.
