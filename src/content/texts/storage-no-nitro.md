> [!definicao]
>
> O Nitro tem um **armário de chave e valor**: você guarda algo sob um nome e pede de volta pelo nome. O código é sempre o mesmo. Um **driver** decide se o armário é a memória, uma pasta no disco ou um [Redis](/conceitos/redis-com-nodejs).

> [!analogia] As gavetas do escritório
>
> Cada gaveta tem uma etiqueta. Você pede "a chave reserva da gaveta tal" e não quer saber se o móvel é de madeira ou de aço. Se amanhã trocarem o móvel, **o seu pedido continua igual**. Trocar o móvel é trocar o driver.

```animacao
gavetas-do-escritorio-nuxtjs
```

## Guardar e ler

```ts server/api/visitas.get.ts
import { useStorage } from 'nitropack/runtime'
import { defineHandler } from 'nuxt/server'

export default defineHandler(async () => {
  const gaveta = useStorage('data')
  const visitas = ((await gaveta.getItem<number>('visitas')) ?? 0) + 1
  await gaveta.setItem('visitas', visitas)
  return { visitas }
})
```

```bash
curl -s -w '\n' http://localhost:3000/api/visitas
curl -s -w '\n' http://localhost:3000/api/visitas
```

```text Resposta
{"visitas":1}
{"visitas":2}
```

> [!sim] useStorage('data')
>
> A gaveta `data` já vem pronta em um servidor Node. Ela grava na pasta `.data/kv`, e o número sobrevive a um reinício. Ponha `.data` no `.gitignore`.

> [!nao] useStorage() sem nome
>
> Vai para a memória. Some quando o servidor desliga.

## As operações

| Função | O que faz |
|---|---|
| `getItem(chave)` | Lê. Devolve `null` se não existir |
| `setItem(chave, valor)` | Grava. Objetos viram JSON |
| `hasItem(chave)` | Diz se existe |
| `removeItem(chave)` | Apaga |
| `getKeys(prefixo)` | Lista os nomes |

Organize os nomes com dois-pontos: `reserva:7`, `reserva:8`. Assim `getKeys('reserva')` acha todas.

## Trocar o móvel

```ts Redis em produção, disco em desenvolvimento
export default defineNuxtConfig({
  nitro: {
    storage: {
      sessoes: { driver: 'redis' },
    },
    devStorage: {
      sessoes: { driver: 'fs', base: './.data/sessoes' },
    },
  },
})
```

O código usa `useStorage('sessoes')` nos dois casos. O driver do Redis pede `npm install ioredis`.

> [!nao] Senha no nuxt.config fica gravada
>
> O que está em `nitro.storage` é escrito dentro do build. Para uma senha que vem do ambiente, monte a gaveta em um [plugin do Nitro](/conceitos/plugins-do-nitro):

```ts server/plugins/gavetas.ts
import { defineNitroPlugin, useStorage } from 'nitropack/runtime'
import redisDriver from 'unstorage/drivers/redis'
import { useRuntimeConfig } from 'nuxt/server'

export default defineNitroPlugin(() => {
  const { redisUrl } = useRuntimeConfig()
  useStorage().mount('sessoes', redisDriver({ url: redisUrl }))
})
```

## Arquivos que só o servidor lê

A pasta `server/assets` entra no build e é lida pela gaveta `assets:server`. Um modelo de e-mail, por exemplo:

```html server/assets/emails/reserva.html
<p>Olá, {nome}. Sua reserva está confirmada.</p>
```

```ts server/api/previa.get.ts
import { useStorage } from 'nitropack/runtime'
import { defineHandler } from 'nuxt/server'

export default defineHandler(async () => {
  const modelo = await useStorage('assets:server').getItem<string>('emails:reserva.html')
  return modelo?.replace('{nome}', 'Ana')
})
```

```bash
curl -s http://localhost:3000/api/previa
```

```text Resposta
<p>Olá, Ana. Sua reserva está confirmada.</p>
```

A barra da pasta vira dois-pontos. Diferente de `public/`, ninguém acessa esse arquivo pelo navegador.

## Limites

> [!nao] Não é um banco
>
> Não há filtro, ordenação nem transação. Duas pessoas ao mesmo tempo no contador acima podem ler o mesmo número e perder uma visita. Para reservas e pagamentos, use um [banco de dados](/conceitos/banco-de-dados-no-nuxt).

> [!nao] Várias máquinas
>
> O disco é de cada uma. Com mais de um servidor, ou em funções na nuvem, use um driver de rede, como o Redis.
