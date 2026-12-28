> [!definicao]
>
> Em um pedido comum, o navegador pergunta e o servidor responde. No **tempo real**, a conexão fica aberta, e o servidor fala **quando tem novidade**. O Nitro oferece dois jeitos: **SSE**, de mão única, e **WebSocket**, de mão dupla.

> [!analogia] Rádio e telefone
>
> O SSE é um **rádio** ligado na estação da pousada: você só escuta. O WebSocket é um **telefone** com a linha aberta: os dois falam quando querem. Para saber se a piscina abriu, basta o rádio.

```animacao
radio-e-telefone-nuxtjs
```

## Qual usar

| | Perguntar de novo | SSE | WebSocket |
|---|---|---|---|
| Quem fala | Navegador pergunta | Só o servidor | Os dois |
| Reconecta sozinho | Não se aplica | Sim | Você escreve |
| Bom para | Mudança a cada minuto | Avisos, vagas, progresso | Chat, jogo, edição em conjunto |

Às vezes, [atualizar a cada 30 segundos](/conceitos/atualizar-dados-no-nuxt) resolve, com muito menos código.

## SSE: o servidor avisa

```ts server/api/vagas.get.ts
import { createEventStream, defineEventHandler } from 'h3'

export default defineEventHandler((event) => {
  const canal = createEventStream(event)
  let vagas = 3

  const relogio = setInterval(async () => {
    vagas--
    await canal.push(JSON.stringify({ vagas }))
    if (vagas === 0) await canal.close()
  }, 200)

  canal.onClosed(() => clearInterval(relogio))
  return canal.send()
})
```

```bash
curl -sN http://localhost:3000/api/vagas
```

```text Resposta
data: {"vagas":2}

data: {"vagas":1}

data: {"vagas":0}
```

As três mensagens chegam pela mesma conexão, uma a cada 200 milissegundos. O `onClosed` para o relógio quando a pessoa vai embora. Sem ele, o servidor seguiria trabalhando para ninguém.

Na página:

```vue app/pages/index.vue
<script setup lang="ts">
const vagas = ref<number>()
let radio: EventSource | undefined

onMounted(() => {
  radio = new EventSource('/api/vagas')
  radio.onmessage = (e) => {
    vagas.value = JSON.parse(e.data).vagas
    if (vagas.value === 0) radio?.close()
  }
})
onBeforeUnmount(() => radio?.close())
</script>

<template>
  <p>Vagas: {{ vagas ?? 'conectando…' }}</p>
</template>
```

> [!atencao] Feche você
>
> O `EventSource` tenta de novo sempre que a conexão cai. Se o servidor encerrou de propósito, chame `close()`.

## WebSocket: os dois falam

É preciso ligar o recurso, ainda experimental:

```ts nuxt.config.ts
export default defineNuxtConfig({
  nitro: { experimental: { websocket: true } },
})
```

```ts server/routes/_recepcao.ts
import { defineWebSocketHandler } from 'h3'

export default defineWebSocketHandler({
  upgrade(pedido) {
    const quarto = new URL(pedido.url).searchParams.get('quarto')
    if (!quarto) return new Response('Diga o quarto', { status: 401 })
  },
  open(pessoa) {
    pessoa.subscribe('recepcao')
    pessoa.send('Bem-vindo')
  },
  message(pessoa, recado) {
    pessoa.publish('recepcao', recado.text()) // todos, menos quem mandou
  },
})
```

| Função | Quando roda |
|---|---|
| `upgrade` | Antes de aceitar. Devolva um erro para recusar |
| `open` | A conexão abriu |
| `message` | Chegou um recado |
| `close` | Alguém saiu |

```vue app/pages/chat.vue
<script setup lang="ts">
const recados = ref<string[]>([])
const texto = ref('')
let linha: WebSocket | undefined

onMounted(() => {
  const url = new URL('/_recepcao?quarto=mar', location.href)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  linha = new WebSocket(url)
  linha.onmessage = (e) => recados.value.push(String(e.data))
})
onBeforeUnmount(() => linha?.close())

function enviar() {
  linha?.send(texto.value)
  recados.value.push(`Você: ${texto.value}`)
  texto.value = ''
}
</script>

<template>
  <ul>
    <li v-for="(r, i) in recados" :key="i">{{ r }}</li>
  </ul>
  <form @submit.prevent="enviar">
    <input v-model="texto" aria-label="Recado"> <button>Enviar</button>
  </form>
</template>
```

Tudo fica no `onMounted`, porque no servidor não existe conexão de longa duração com a página.

## Cuidados

> [!nao] O middleware não vigia aqui
>
> O [middleware de servidor](/conceitos/middleware-de-servidor-no-nuxt) não roda na abertura do WebSocket. A conferência de quem é a pessoa vai no `upgrade`.

> [!nao] A conexão cai
>
> Celular troca de rede, servidor reinicia. O navegador não reabre um WebSocket sozinho: veja [reconexão](/conceitos/reconexao-do-websocket).

> [!nao] Duas máquinas não se ouvem
>
> `publish` alcança quem está ligado **naquele processo**. Com mais de um, é preciso um intermediário, como em [WebSocket em vários servidores](/conceitos/websocket-em-varios-servidores).

> [!atencao] Nem toda hospedagem aceita
>
> Funções na nuvem encerram em segundos ou minutos. Conexões longas pedem um servidor Node ou uma plataforma que as suporte.
