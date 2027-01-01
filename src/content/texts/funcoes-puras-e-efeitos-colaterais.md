> [!definicao]
>
> Uma **função pura** obedece a duas regras. Com a **mesma entrada**, devolve sempre a **mesma saída**. E ela **não muda nada** fora dela. Qualquer outra coisa que uma função faça, como gravar, mostrar na tela ou alterar uma lista recebida, é um **efeito colateral**.

> [!analogia] A calculadora e o caixa
>
> Na **calculadora**, 2 vezes 8 dá 16, hoje, amanhã e em qualquer loja. Apertar de novo não gasta nada. O **caixa** é diferente: cada vez que você aperta "receber", a gaveta abre, o dinheiro entra e a nota sai. Apertar duas vezes cobra duas vezes. Os dois são úteis. O perigo é uma calculadora que, escondida, também abre a gaveta.

```animacao
calculadora-e-caixa-js
```

## Pura e impura, lado a lado

```js puras.js
const total = (bolas, preco) => bolas * preco

let vendidas = 0
function vender(bolas, preco) {
  vendidas += bolas
  return bolas * preco
}

console.log(total(2, 8), total(2, 8), total(2, 8))
console.log(vender(2, 8), vender(2, 8), 'vendidas:', vendidas)
```

O resultado:

```text saída
16 16 16
16 16 vendidas: 4
```

As duas devolvem 16. Só que `vender` deixou um rastro: a variável lá fora mudou. Quem olha apenas `vender(2, 8)` não tem como saber disso.

## As três formas de deixar de ser pura

```js impuras.js
let taxa = 2
const comTaxa = (preco) => preco + taxa
console.log(comTaxa(10))
taxa = 5
console.log(comTaxa(10))

function maisBarato(precos) {
  return precos.sort((a, b) => a - b)[0]
}
const cardapio = [9, 7, 12]
console.log(maisBarato(cardapio), cardapio)
```

O resultado:

```text saída
12
15
7 [ 7, 9, 12 ]
```

1. **Lê algo de fora que muda.** A mesma chamada, `comTaxa(10)`, deu dois resultados.
2. **Altera o que recebeu.** `maisBarato` só devia olhar, e reordenou o cardápio de quem chamou.
3. **Conversa com o mundo.** `console.log`, `fetch`, gravar arquivo, mexer na página, sortear com `Math.random` ou ler a hora com `Date.now`.

## Como consertar

O remédio é quase sempre o mesmo: o que vinha de fora **vira argumento**, e o que era alterado **vira cópia**.

```js conserto.js
const comTaxa = (preco, taxa) => preco + taxa
const maisBarato = (precos) => Math.min(...precos)
const saudacao = (nome, hora) => `${hora < 12 ? 'Bom dia' : 'Boa tarde'}, ${nome}`

const cardapio = [9, 7, 12]
console.log(comTaxa(10, 2), maisBarato(cardapio), cardapio)
console.log(saudacao('Léo', 9), '|', saudacao('Léo', 15))
```

O resultado:

```text saída
12 7 [ 9, 7, 12 ]
Bom dia, Léo | Boa tarde, Léo
```

`saudacao` recebe a hora em vez de olhar o relógio. Agora dá para conferir o "Boa tarde" às nove da manhã.

## O que você ganha

| Com funções puras | Porque |
| --- | --- |
| Testar sem preparar nada | Entrada e saída são tudo o que existe |
| Guardar o resultado e reaproveitar | A resposta nunca muda |
| Mudar a ordem das chamadas | Uma não mexe no que a outra usa |
| Achar o defeito mais rápido | O problema está dentro dela, ou no que entrou |

## Núcleo puro, casca com efeitos

Um programa sem efeitos não serve para nada: ninguém veria o resultado. A ideia é **concentrar** os efeitos na borda:

```js nucleo.js
function fecharPedido(pedido, taxa) {
  const soma = pedido.itens.reduce((t, i) => t + i.preco, 0)
  return { ...pedido, total: soma + taxa, status: 'fechado' }
}

function atender(pedido) {
  const fechado = fecharPedido(pedido, 2)
  console.log(`${fechado.cliente} deve pagar ${fechado.total}`)
  return fechado
}

atender({ cliente: 'Eva', itens: [{ preco: 8 }, { preco: 9 }] })
```

O resultado:

```text saída
Eva deve pagar 19
```

As **regras** moram em `fecharPedido`, que é pura e se testa em uma linha. `atender` só busca, chama e mostra.

> [!nao] Mudar por dentro pode
>
> Uma função que cria uma lista nova, dá `push` nela e a devolve continua **pura**. Ninguém de fora viu a mudança. O que importa é o que escapa.

> [!atencao] Nem toda função sem argumentos é suspeita, mas quase
>
> Se uma função não recebe nada e devolve algo diferente a cada vez, ela está lendo o mundo. Se não devolve nada, ela só existe pelo efeito. Nos dois casos, o nome precisa contar isso: `lerHora`, `gravarPedido`.
