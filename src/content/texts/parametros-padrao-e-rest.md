> [!definicao]
>
> **Parâmetros** são os nomes que a função espera receber. Eles podem ter um **valor padrão**, podem **recolher vários** de uma vez com `...` e podem chegar **dentro de um objeto**, com nome em cada um.

> [!analogia] O pedido sem decorar a ordem
>
> "Me vê um **copo**." A Bia já sabe: sem dizer mais nada, são duas bolas, sem calda. São os **padrões** da casa. Se alguém diz "uva, coco, menta…", ela vai **anotando todos**. E a ficha de pedido tem campos com nome, então ninguém precisa decorar se a calda vem antes ou depois do tamanho.

```animacao
ficha-de-pedido-js
```

## Valor padrão

```js padrao.js
function copo(bolas = 2, calda = 'nenhuma') {
  return `${bolas} bolas, calda: ${calda}`
}

console.log(copo())
console.log(copo(3))
console.log(copo(undefined, 'chocolate'))
console.log(copo(null))
```

O resultado:

```text saída
2 bolas, calda: nenhuma
3 bolas, calda: nenhuma
2 bolas, calda: chocolate
null bolas, calda: nenhuma
```

O padrão entra no lugar de `undefined`. Com `null`, não: alguém disse "vazio" de propósito.

O padrão pode ser uma conta, e até usar um parâmetro anterior: `(largura, altura = largura)`.

## Recolher todos

```js rest.js
function total(desconto, ...precos) {
  const soma = precos.reduce((a, b) => a + b, 0)
  return soma - desconto
}

console.log(total(5, 10, 20, 30))
```

O resultado:

```text saída
55
```

O primeiro valor foi para `desconto`, e **todos os outros** viraram a lista `precos`. Só pode haver um recolhedor, e ele é o último.

## Muitas opções: mande um objeto

Leia esta chamada e tente adivinhar o que é cada coisa:

```js
criarPedido('Léo', 2, true, false, null, 'pix')
```

Agora a mesma ideia com nomes:

```js opcoes.js
function criarPedido({ cliente, bolas = 1, calda = false, pagamento = 'dinheiro' } = {}) {
  return `${cliente ?? 'balcão'}: ${bolas} bola(s), calda ${calda ? 'sim' : 'não'}, ${pagamento}`
}

console.log(criarPedido({ cliente: 'Léo', pagamento: 'pix' }))
console.log(criarPedido({ calda: true, cliente: 'Ana', bolas: 3 }))
console.log(criarPedido())
```

O resultado:

```text saída
Léo: 1 bola(s), calda não, pix
Ana: 3 bola(s), calda sim, dinheiro
balcão: 1 bola(s), calda não, dinheiro
```

A ordem não importa, e cada valor diz o que é. O `= {}` do fim é o que permite a última chamada. Sem ele, a função tentaria abrir um `undefined`:

```js semvazio.js
function criar({ cliente }) {
  return cliente
}
criar()
```

O resultado:

```text saída
TypeError: Cannot destructure property 'cliente' of 'undefined' as it is undefined.
```

| Quantos parâmetros? | Forma |
| --- | --- |
| Um ou dois, óbvios | Soltos: `somar(a, b)` |
| Três ou mais, ou opcionais | Objeto de opções |
| Quantidade livre, do mesmo tipo | `...lista` |

> [!atencao] Dois booleanos seguidos pedem um objeto
>
> `salvar(pedido, true, false)` obriga quem lê a abrir a função para entender. `salvar(pedido, { avisar: true, imprimir: false })` se explica na hora.
