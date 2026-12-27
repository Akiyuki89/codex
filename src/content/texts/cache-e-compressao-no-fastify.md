> [!definicao]
>
> **Cache** é guardar um resultado para não refazer o trabalho. Ele pode ficar no navegador, no caminho ou no seu servidor. **Compressão** é encolher a resposta antes de enviar. Os dois deixam a API mais rápida, e o primeiro traz uma pergunta difícil: quando o guardado deixou de valer?

> [!analogia] A garrafa térmica
>
> Passar café a cada xícara leva cinco minutos. Então você passa um bule e guarda na **garrafa térmica**. Quem chega é servido na hora. Depois de um tempo o café fica velho, e alguém passa outro. Guardar pouco dá trabalho. Guardar demais dá café ruim.

```animacao
garrafa-termica-fastify
```

## No navegador: por quanto tempo vale

```bash
npm install @fastify/etag @fastify/compress
```

```ts servidor.ts
import compress from '@fastify/compress'
import etag from '@fastify/etag'
import Fastify from 'fastify'

const app = Fastify()
await app.register(etag)
await app.register(compress)

const cardapio = Array.from({ length: 200 }, (_, i) => ({ id: i + 1, nome: 'Sonho de creme', centavos: 650 }))

app.get('/cardapio', async (_request, reply) => {
  reply.header('cache-control', 'public, max-age=60')
  return cardapio
})

app.get('/meus-pedidos', async (_request, reply) => {
  reply.header('cache-control', 'private, no-store')
  return []
})

await app.listen({ port: 3000 })
```

| Cabeçalho | Quer dizer |
| --- | --- |
| `public, max-age=60` | Qualquer um pode guardar por um minuto |
| `private, max-age=60` | Só o navegador da pessoa guarda |
| `no-cache` | Guarde, mas pergunte sempre antes de usar |
| `no-store` | Não guarde de jeito nenhum |

> [!nao] Dado pessoal em cache público
>
> Um `public` em `/meus-pedidos` faz a CDN guardar a resposta da Ana e entregá-la à Bia. Já aconteceu com empresas grandes. Na dúvida, `private, no-store`.

## A pergunta "mudou?"

O `@fastify/etag` calcula uma impressão digital da resposta. Na volta, o cliente mostra a digital que tem:

```bash
ETAG=$(curl -s -o /dev/null -D - http://localhost:3000/cardapio | tr -d '\r' | awk '/^etag/ {print $2}')
curl -i -H "if-none-match: $ETAG" http://localhost:3000/cardapio
```

```http
HTTP/1.1 304 Not Modified
cache-control: public, max-age=60
etag: "uVVGb+gnY8ujoSGwHzUTe3ZWTwg="
```

O **304** quer dizer "o que você tem ainda vale", e vai sem corpo. O navegador faz isso sozinho. Note o limite: a rota **rodou inteira** para calcular a digital. Economizou rede, e não trabalho do servidor.

## Menos bytes

```bash
curl -s -o /dev/null -w 'sem compressão: %{size_download} bytes\n' http://localhost:3000/cardapio
curl -s -o /dev/null -w 'com compressão: %{size_download} bytes\n' -H 'accept-encoding: gzip' http://localhost:3000/cardapio
```

```text
sem compressão: 9893 bytes
com compressão: 565 bytes
```

O exemplo é generoso, porque o cardápio repete o mesmo nome duzentas vezes. Uma lista comum encolhe menos. Respostas abaixo de 1024 bytes nem são comprimidas, pois não compensa.

Comprimir gasta processador. Se há um [proxy reverso](/conceitos/proxy-reverso-no-fastify) na frente, deixe com ele: o Node fica livre para as suas rotas.

## No servidor: não refazer a conta

Um relatório que leva dois segundos, pedido por cem pessoas, não precisa ser feito cem vezes:

```ts relatorio.ts
import { setTimeout as esperar } from 'node:timers/promises'
import Fastify from 'fastify'

let vezes = 0
async function calcularRelatorio() {
  vezes++
  await esperar(100)
  return { vendas: 1840 }
}

let guardado: { valor: ReturnType<typeof calcularRelatorio>; ate: number } | undefined

function relatorio() {
  if (!guardado || guardado.ate < Date.now()) {
    guardado = { valor: calcularRelatorio(), ate: Date.now() + 30_000 }
    guardado.valor.catch(() => { guardado = undefined })
  }
  return guardado.valor
}

const app = Fastify()
app.get('/relatorio', relatorio)

await Promise.all(Array.from({ length: 100 }, () => app.inject('/relatorio')))
console.log('pedidos: 100, contas feitas:', vezes)
```

```bash
node relatorio.ts
```

```text
pedidos: 100, contas feitas: 1
```

Guardou-se a **promessa**, e não o resultado pronto. Os cem pedidos chegaram juntos, com a conta ainda no meio, e todos esperaram a mesma. Se guardasse só o valor final, os cem a teriam começado. E o `catch` evita guardar um erro por trinta segundos.

> [!sim] Quando crescer
>
> Para guardar muitas chaves, com limite de memória, o pacote `async-cache-dedupe` faz esse mesmo trabalho e aceita Redis. Com vários servidores, um [Redis](/conceitos/redis-com-nodejs) deixa todos usarem a mesma garrafa.

> [!atencao] Meça antes de guardar
>
> Cache esconde o problema e cria outro: dado velho. Antes, veja se falta um índice no banco ou se a rota busca mais do que devolve. Muita consulta de dois segundos vira de dois milissegundos sem cache nenhum.
