> [!definicao]
>
> Com `await`, uma Promise rejeitada **vira um erro comum**, lançado naquela linha. O `try/catch` o pega do mesmo jeito que pega qualquer outro. O detalhe é que o **`await` precisa estar dentro do `try`**.

> [!analogia] A rede do trapezista
>
> A rede só serve se estiver **embaixo** na hora do salto. Chamar sem `await` é mandar o trapezista pular e **ir embora com a rede**. Ele cai mais tarde, e no chão.

```animacao
rede-do-trapezista-js
```

## O certo

```js certo.mjs
async function buscarPreco(sabor) {
  if (sabor !== 'uva') throw new Error(`Não temos ${sabor}`)
  return 8
}

async function mostrar(sabor) {
  console.log('carregando…')
  try {
    const preco = await buscarPreco(sabor)
    console.log('R$', preco)
  } catch (erro) {
    console.log('Ops:', erro.message)
  } finally {
    console.log('esconde o carregando')
  }
}

await mostrar('uva')
await mostrar('figo')
```

O resultado:

```text saída
carregando…
R$ 8
esconde o carregando
carregando…
Ops: Não temos figo
esconde o carregando
```

## A rede fora do lugar

```js fora.mjs
const falhar = async () => { throw new Error('caí') }

async function semAwait() {
  try {
    return falhar()
  } catch {
    return 'peguei'
  }
}
async function comAwait() {
  try {
    return await falhar()
  } catch {
    return 'peguei'
  }
}

console.log(await semAwait().catch((e) => `escapou: ${e.message}`))
console.log(await comAwait())
```

O resultado:

```text saída
escapou: caí
peguei
```

`return await` parece repetido, mas **dentro de um `try`** ele muda tudo. Fora de um `try`, tanto faz.

## Não pegue o que não sabe resolver

```js
async function salvar(pedido) {
  try {
    return await enviar(pedido)
  } catch (erro) {
    if (erro.name === 'TimeoutError') return enviar(pedido)   // sei resolver
    throw erro                                                // não sei: sobe
  }
}
```

Um `catch` que só faz `console.log(erro)` e segue em frente transforma um problema claro em um `undefined` misterioso três telas depois.

| Onde tratar | O quê |
| --- | --- |
| Perto do pedido | O que dá para resolver: repetir, usar um valor guardado |
| Na borda (tela, rota) | Mostrar uma mensagem à pessoa |
| No topo do programa | Registrar o que ninguém esperava |

## Dois ao mesmo tempo

```js
const a = buscarCliente()
const b = buscarPedido()
const cliente = await a   // se b falhar enquanto espero a…
const pedido = await b
```

Se `b` falha **antes** de alguém chegar ao `await b`, o erro fica sem dono por um instante, e o Node.js pode encerrar o programa. `await Promise.all([a, b])` cuida das duas.

> [!atencao] O try grande demais
>
> Um `try` de quarenta linhas pega até o seu erro de digitação e responde "sem conexão". Cerque só a linha que fala com o mundo de fora.
