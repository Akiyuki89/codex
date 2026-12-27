> [!definicao]
>
> **Cache** é guardar um resultado para usar de novo. Há dois lugares: **fora** do servidor, no navegador ou na CDN, e **dentro**, na memória. O de fora é melhor, porque o pedido nem chega até você.

> [!analogia] A lousa da feira
>
> O feirante escreve os preços na **lousa**. Sem ela, cada freguês pergunta, e ele liga para o sítio toda vez. A lousa resolve, com um perigo: o preço muda, e **alguém esquece de apagar**. Por isso ele escreve também: “preços **de hoje**”.

```animacao
lousa-da-feira-express
```

## No navegador: o ETag

O Express já põe em cada resposta um **ETag**, que é a impressão digital do conteúdo. Na próxima vez, o navegador manda essa impressão e pergunta: “ainda é esta?”.

```ts app.ts
import express from 'express'

const app = express()

app.get('/livros', (req, res) => {
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
  res.json([{ id: 7, titulo: 'Torto Arado' }])
})

app.get('/perfil', (req, res) => {
  res.set('Cache-Control', 'private, no-cache')
  res.json({ nome: 'Ana' })
})

app.listen(3000)
```

```bash
curl -i http://localhost:3000/livros
```

```http Primeira vez
HTTP/1.1 200 OK
Cache-Control: public, max-age=60, stale-while-revalidate=300
ETag: W/"21-4YBjVC3j0yh+BcyInl5uExmHOMA"
[{"id":7,"titulo":"Torto Arado"}]
```

```bash
curl -i http://localhost:3000/livros -H 'If-None-Match: W/"21-4YBjVC3j0yh+BcyInl5uExmHOMA"'
```

```http Com a impressão digital
HTTP/1.1 304 Not Modified
Cache-Control: public, max-age=60, stale-while-revalidate=300
ETag: W/"21-4YBjVC3j0yh+BcyInl5uExmHOMA"
```

O **304** vai sem corpo: “pode usar o que você tem”. Economiza rede, mas a rota **rodou** do mesmo jeito. Quem evita o pedido é o `max-age`.

| `Cache-Control` | Significa |
| --- | --- |
| `public, max-age=60` | Qualquer um guarda por um minuto e nem pergunta |
| `private` | Só o navegador da pessoa, e nunca a CDN |
| `no-cache` | Guarde, mas **pergunte** antes de usar |
| `no-store` | Não guarde em lugar nenhum |
| `stale-while-revalidate=300` | Use o velho enquanto busca o novo |

O `no-cache` não quer dizer “sem cache”. Quem quer isso usa o `no-store`.

## Na memória do servidor

Para um resultado caro que muitos pedem, o **`lru-cache`** guarda os mais usados e joga fora os esquecidos:

```bash
npm install lru-cache
```

```ts mais-lidos.ts
import { setTimeout as esperar } from 'node:timers/promises'
import { LRUCache } from 'lru-cache'

let idas = 0

async function consultarBanco(ano: string) {
  idas++
  await esperar(300) // uma consulta pesada
  return [{ titulo: 'Torto Arado', ano }]
}

const cache = new LRUCache<string, { titulo: string; ano: string }[]>({
  max: 500, // nunca mais do que isso
  ttl: 60_000, // vence em um minuto
  fetchMethod: (ano) => consultarBanco(ano),
})

export const maisLidos = (ano: string) => cache.fetch(ano)
export const esquecer = (ano: string) => cache.delete(ano)
export const quantasIdas = () => idas
```

```ts provar.ts
import { esquecer, maisLidos, quantasIdas } from './mais-lidos.ts'

// dez pessoas ao mesmo tempo
await Promise.all(Array.from({ length: 10 }, () => maisLidos('2026')))
console.log('idas ao banco:', quantasIdas())

await maisLidos('2026')
console.log('depois:', quantasIdas())

esquecer('2026') // alguém devolveu um livro
await maisLidos('2026')
console.log('sem o cache:', quantasIdas())
```

```bash
node provar.ts
```

```text Resposta
idas ao banco: 1
depois: 1
sem o cache: 2
```

Dez pedidos juntos, **uma** ida. O `fetch` do `lru-cache` faz os outros esperarem a mesma resposta. Sem isso, no segundo em que o cache vence, todos vão ao banco de uma vez.

## Quando o dado muda

- **Deixe vencer.** Um prazo curto resolve quase tudo. Pergunte: “posso mostrar algo de um minuto atrás?”.
- **Apague ao gravar.** Mais certo, mas você precisa lembrar de **todos** os lugares que gravam.

Com vários processos, cada um tem a sua lousa. Se elas não podem discordar, use uma só, no [Redis](/conceitos/redis-com-nodejs).

> [!nao] O perfil da Ana aparece para o Bruno
>
> É o pior defeito de cache. Acontece quando uma resposta pessoal sai como `public`, ou quando a chave não tem o **número da pessoa**. Em rota com login, use `private` ou `no-store`.

> [!atencao] Um Map não é um cache
>
> Ele nunca joga nada fora. Com uma chave por visitante, a memória sobe até o processo cair. Sempre use um limite de tamanho.
