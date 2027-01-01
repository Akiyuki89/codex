> [!definicao]
>
> **`Promise.all`** espera **todas** se cumprirem e devolve a lista de valores; se **uma** falhar, falha junto. **`Promise.allSettled`** espera todas **terminarem**, e conta como foi cada uma.

> [!analogia] A mesa de amigos
>
> Com `all`, o grupo só pede quando **todos** chegarem; se um avisa que não vem, o jantar é **cancelado**. Com `allSettled`, na hora marcada você faz a **chamada**: este veio, este não veio e por quê. E janta com quem está.

```animacao
mesa-de-amigos-js
```

## Tudo ou nada

```js all.mjs
const buscar = (nome, ms) => new Promise((ok) => setTimeout(ok, ms, nome))

const [cliente, pedido, loja] = await Promise.all([
  buscar('Léo', 30),
  buscar('pedido 482', 10),
  buscar('Centro', 20),
])
console.log(cliente, '|', pedido, '|', loja)
```

O resultado:

```text saída
Léo | pedido 482 | Centro
```

O pedido chegou primeiro, e mesmo assim a lista respeita **a ordem em que você escreveu**. O tempo total é o do mais lento, e não a soma.

## Quando um falha

```js falha.mjs
const ok = (nome, ms) => new Promise((r) => setTimeout(() => { console.log('  terminou', nome); r(nome) }, ms))
const ruim = (ms) => new Promise((_, r) => setTimeout(r, ms, new Error('o estoque caiu')))

try {
  await Promise.all([ok('cliente', 30), ruim(10)])
} catch (erro) {
  console.log('all falhou:', erro.message)
}
```

O resultado:

```text saída
all falhou: o estoque caiu
  terminou cliente
```

O `all` avisa **no primeiro erro**. Repare na linha seguinte: o outro pedido **continuou** e terminou, só que ninguém usou o resultado. Falhar não é cancelar.

## O relatório

```js relatorio.mjs
const r = await Promise.allSettled([
  Promise.resolve('uva'),
  Promise.reject(new Error('coco em falta')),
])

for (const x of r) {
  if (x.status === 'fulfilled') console.log('veio:', x.value)
  else console.log('não veio:', x.reason.message)
}
```

O resultado:

```text saída
veio: uva
não veio: coco em falta
```

## Qual usar

| Situação | Escolha |
| --- | --- |
| A tela só faz sentido com tudo | `all` |
| Blocos independentes em um painel | `allSettled` |
| Enviar cem e-mails e saber quais falharam | `allSettled` |
| Salvar partes que dependem umas das outras | Nenhum: use uma transação no servidor |

Os dois aceitam valores comuns misturados: `Promise.all([1, buscar()])` funciona. E `Promise.all([])` se cumpre com `[]`.

> [!atencao] O map dentro do all
>
> `Promise.all(lista.map(async (x) => ...))` é a dupla que você mais vai escrever. Com três itens, ótimo. Com três mil, são três mil pedidos **no mesmo segundo**, e o servidor recusa. Aí é preciso limitar quantos rodam juntos.
