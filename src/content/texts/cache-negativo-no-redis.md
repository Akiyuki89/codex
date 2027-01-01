> [!definicao]
>
> **Cache negativo** é guardar a resposta "**isto não existe**". Sem ele, quem pergunta por algo inexistente passa direto pelo cache, **todas as vezes**, e chega ao banco. Quando isso acontece muito, chama-se *cache penetration*.

> [!analogia] "Tem pizza de jaca?"
>
> Um cliente pergunta por pizza de **jaca**. Não está no quadro, e a Ana vai até o livro. Não existe. Ela volta e diz não. Chega outro: "tem de jaca?". Lá vai ela **de novo**. Na décima vez, ela escreve no quadro: "**jaca: não temos**". Acabaram as caminhadas.

```animacao
pizza-de-jaca-redis
```

## O problema e a cura

```js jaca.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

const livro = { calabresa: '42' }
let idas = 0
const lerDoLivro = async (sabor) => { idas++; return livro[sabor] ?? null }
const NAO_EXISTE = '__nao_existe__'

async function semMarca(sabor) {
  const pronto = await redis.get(`preco:${sabor}`)
  if (pronto) return pronto
  const valor = await lerDoLivro(sabor)
  if (valor) await redis.set(`preco:${sabor}`, valor, { EX: 300 })
  return valor
}

async function comMarca(sabor) {
  const pronto = await redis.get(`preco:${sabor}`)
  if (pronto === NAO_EXISTE) return null
  if (pronto) return pronto
  const valor = await lerDoLivro(sabor)
  await redis.set(`preco:${sabor}`, valor ?? NAO_EXISTE, { EX: valor ? 300 : 30 })
  return valor
}

for (const [nome, funcao] of [['Sem marca', semMarca], ['Com marca', comMarca]]) {
  idas = 0
  for (let i = 0; i < 50; i++) await funcao('jaca')
  console.log(nome + ', idas ao livro:', idas)
}
console.log('No quadro:', await redis.get('preco:jaca'), '| prazo:', await redis.ttl('preco:jaca'))
redis.close()
```

O resultado:

```text saída
Sem marca, idas ao livro: 50
Com marca, idas ao livro: 1
No quadro: __nao_existe__ | prazo: 30
```

Repare em duas escolhas:

- A marca é um texto que **nunca** seria um preço. Usar `0` ou vazio confundiria com um valor real.
- O prazo é **curto**: 30 segundos, e não 300.

## Por que prazo curto

Amanhã o Beto cria a pizza de jaca. Se a marca "não temos" durasse um dia, ninguém conseguiria pedi-la. Ao criar o produto, apague a marca:

```text conversa
> SET preco:jaca "__nao_existe__" EX 30
OK
> DEL preco:jaca
(integer) 1
> GET preco:jaca
(nil)
```

## Quando os pedidos são inventados

Um programa malicioso pode pedir `produto:1`, `produto:2`, até o milhão, todos inexistentes. Cada um criaria **uma marca**, e o Redis encheria de "não temos". Três defesas, nesta ordem:

1. **Conferir o formato** antes de tudo. Se o código tem de ter 8 letras, recuse o resto sem consultar nada.
2. **Filtro de Bloom** com tudo que existe. Se ele diz não, é não.
3. **Limite de pedidos** por pessoa.

O Bloom em ação:

```text conversa
> BF.MADD cardapio calabresa atum milho
1) (integer) 1
2) (integer) 1
3) (integer) 1
> BF.EXISTS cardapio calabresa
(integer) 1
> BF.EXISTS cardapio jaca
(integer) 0
```

Ele ocupa pouco e nunca diz "não" para algo que existe. Lembre de **acrescentar** cada produto novo ao filtro.

## Resumo

| Situação | Solução |
| --- | --- |
| Poucos nomes inexistentes, repetidos | Marca com prazo curto |
| Muitos nomes inventados, diferentes | Bloom e limite de pedidos |
| Códigos fora do formato | Recusar na entrada |

> [!atencao] Não confunda "não existe" com "deu erro"
>
> Se o banco falhou, não grave a marca de inexistente: você estaria dizendo a todos, por 30 segundos, que o produto sumiu. Marque só quando o banco **respondeu** que não há.
