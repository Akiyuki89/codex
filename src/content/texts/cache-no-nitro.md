> [!definicao]
>
> **Cache** é guardar uma resposta pronta para não refazer o trabalho. O Nitro faz isso com uma função em volta da sua: ela roda uma vez, e os pedidos seguintes recebem a cópia.

> [!analogia] O quadro do tempo
>
> O recepcionista liga para o serviço de meteorologia e escreve a previsão no quadro. Quem perguntar na próxima hora recebe a do quadro, **na hora**. Passada uma hora, ele liga de novo. Ligar a cada pergunta seria a mesma informação, cem vezes mais devagar.

```animacao
quadro-do-tempo-nuxtjs
```

## Uma rota com cópia

```ts server/api/clima.get.ts
import { defineCachedEventHandler } from 'nitropack/runtime'

let consultas = 0

export default defineCachedEventHandler(async () => {
  consultas++
  await new Promise((pronto) => setTimeout(pronto, 500)) // finge um serviço lento
  return { graus: 27, consultas }
}, { maxAge: 60 * 60 })
```

```bash
curl -s -w '\n' http://localhost:3000/api/clima
curl -s -w '\n' http://localhost:3000/api/clima
```

```text Resposta
{"graus":27,"consultas":1}
{"graus":27,"consultas":1}
```

A segunda resposta veio em poucos milissegundos, e o contador não andou.

## Uma função com cópia

Quando várias rotas usam o mesmo cálculo, guarde a função:

```ts server/utils/cotacao.ts
import { defineCachedFunction } from 'nitropack/runtime'

let buscas = 0

export const cotacao = defineCachedFunction(async (moeda: string) => {
  buscas++
  return { moeda, valor: moeda === 'USD' ? 5.4 : 6.1, buscas }
}, {
  name: 'cotacao',
  maxAge: 300,
  getKey: (moeda: string) => moeda,
})
```

```ts server/api/cotacao.get.ts
import { defineHandler, getQuery } from 'nuxt/server'

export default defineHandler((event) => cotacao(String(getQuery(event).moeda)))
```

```bash
curl -s -w '\n' 'http://localhost:3000/api/cotacao?moeda=USD'
curl -s -w '\n' 'http://localhost:3000/api/cotacao?moeda=EUR'
curl -s -w '\n' 'http://localhost:3000/api/cotacao?moeda=USD'
```

```text Resposta
{"moeda":"USD","valor":5.4,"buscas":1}
{"moeda":"EUR","valor":6.1,"buscas":2}
{"moeda":"USD","valor":5.4,"buscas":1}
```

`getKey` faz uma gaveta por moeda. Sem `name`, duas funções diferentes com o mesmo argumento dividiriam a gaveta.

## Opções

| Opção | Padrão | O que faz |
|---|---|---|
| `maxAge` | `1` | Segundos em que a cópia é nova |
| `swr` | `true` | Vencida, entrega a velha e refaz por trás |
| `staleMaxAge` | | Até quando a velha ainda serve |
| `getKey` | URL ou argumentos | O nome da cópia |
| `varies` | | Cabeçalhos que mudam a resposta |
| `shouldBypassCache` | | Uma função: `true` ignora o cache |

`swr` é a mesma ideia da [garrafa térmica](/conceitos/swr-e-isr-no-nuxt): ninguém espera pela renovação.

## O perigo: a resposta de outra pessoa

> [!nao] Conta, carrinho, reservas
>
> Se a rota responde "Olá, Ana" e fica em cache, o próximo visitante lê "Olá, Ana".

O Nitro ajuda: dentro de uma rota com cache, os cookies e a autorização **não chegam** ao seu código, a menos que você os liste em `varies`. Se a rota precisa saber quem é a pessoa, o melhor é não usar cache nela. Guarde a parte comum em uma função.

Só `GET` e `HEAD` são guardados, e respostas de erro não entram.

## Onde fica, e como apagar

Em produção, a cópia fica na **memória** do servidor. Some ao reiniciar, e cada máquina tem a sua. Para dividir entre máquinas, monte a gaveta `cache` em um Redis, como em [storage](/conceitos/storage-no-nitro).

Para apagar depois de uma mudança, remova pela gaveta:

```ts server/api/admin/limpar.post.ts
import { useStorage } from 'nitropack/runtime'
import { defineHandler } from 'nuxt/server'

export default defineHandler(async () => {
  const gaveta = useStorage('cache')
  const chaves = await gaveta.getKeys('nitro:functions:cotacao')
  await Promise.all(chaves.map((c) => gaveta.removeItem(c)))
  return { apagadas: chaves.length }
})
```

```bash
curl -s -w '\n' -X POST http://localhost:3000/api/admin/limpar
```

```text Resposta
{"apagadas":2}
```

Em um site de verdade, [proteja](/conceitos/proteger-rotas-no-nuxt) essa rota.
