> [!definicao]
>
> Um **plugin do Nitro** é uma função que roda **uma vez, quando o servidor liga**. Dentro dela você se inscreve em *hooks*, os momentos em que o Nitro avisa que algo aconteceu.

> [!analogia] A rotina do gerente
>
> De manhã, antes de abrir a porta, o gerente acende as luzes e **deixa combinado**: "chegou hóspede, me avise", "deu problema, me ligue", "na hora de fechar, desligue o gás". Ele faz isso uma vez. Os avisos acontecem o dia todo.

```animacao
rotina-do-gerente-nuxtjs
```

## Os momentos

| Hook | Quando |
|---|---|
| `request` | Chegou um pedido |
| `beforeResponse` | A resposta está pronta, mas não saiu |
| `afterResponse` | A resposta já foi (não roda se a rota falhou) |
| `error` | Alguma coisa quebrou |
| `close` | O servidor está desligando |

## Um registro de tempo

```ts server/plugins/tempo.ts
import { defineNitroPlugin } from 'nitropack/runtime'

export default defineNitroPlugin((nitro) => {
  console.log('Servidor ligado')

  nitro.hooks.hook('request', (event) => {
    event.context.inicio = Date.now()
  })

  nitro.hooks.hook('afterResponse', (event) => {
    if (!event.path.startsWith('/api/')) return
    console.log(event.method, event.path, `${Date.now() - Number(event.context.inicio)} ms`)
  })

  nitro.hooks.hook('close', () => console.log('Desligando'))
})
```

```ts server/api/ola.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(() => 'olá')
```

No terminal do servidor, ao ligar e depois de um pedido:

```text Terminal
Servidor ligado
GET /api/ola 1 ms
```

> [!atencao] event com outro formato
>
> Nos hooks do Nitro, `event` vem direto do h3: o endereço é `event.path`, e não `event.url`. Nas rotas com `'nuxt/server'`, é `event.url.pathname`.

## Mexer no HTML

O Nuxt também avisa quando monta uma página. O hook `render:html` deixa mudar o HTML antes de sair:

```ts server/plugins/aviso.ts
import { defineNitroPlugin } from 'nitropack/runtime'
import { useServerHooks } from 'nuxt/server'

export default defineNitroPlugin(() => {
  useServerHooks().hook('render:html', (html) => {
    html.bodyPrepend.push('<!-- servido pela Vento Sul -->')
  })
})
```

```bash
curl -s http://localhost:3000/ | grep -o '<!-- servido[^>]*>'
```

```text Resposta
<!-- servido pela Vento Sul -->
```

É um recurso para casos raros. Título, metas e scripts têm caminho melhor em [useHead](/conceitos/meta-tags-no-nuxt).

## Abrir e fechar conexões

```ts Uma conexão que dura a vida do servidor
export default defineNitroPlugin((nitro) => {
  const banco = abrirBanco()
  nitro.hooks.hook('close', () => banco.encerrar())
})
```

> [!nao] Não há espera
>
> Se a função for `async`, o Nitro **não aguarda**. O primeiro pedido pode chegar antes de a conexão abrir. Guarde a promessa e espere por ela dentro da rota, ou abra a conexão no primeiro uso.

> [!nao] Em funções na nuvem
>
> O servidor liga e desliga muitas vezes ao dia, e o plugin roda em cada uma. Não ponha ali trabalho demorado, nem algo que só pode acontecer uma vez.

## Plugin do Nitro ou do Nuxt?

| | `server/plugins` | [`app/plugins`](/conceitos/plugins-do-nuxt) |
|---|---|---|
| Roda | Uma vez, ao ligar o servidor | A cada visita, ao criar o app Vue |
| Serve para | Conexões, registro, monitoramento | Bibliotecas e diretivas do Vue |
