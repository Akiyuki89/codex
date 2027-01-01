> [!definicao]
>
> **IIFE** é a sigla em inglês de "expressão de função chamada imediatamente". Você escreve uma função e, na mesma hora, põe os parênteses que a executam.

> [!analogia] O provador de roupa
>
> Antes de haver camarins, quem queria experimentar uma roupa pedia para alguém segurar uma **cortina**: entrava, trocava, saía, e a cortina sumia. A IIFE é essa cortina improvisada. Hoje a loja tem **camarins de verdade**: os blocos e os módulos.

```animacao
cortina-improvisada-js
```

## A forma

```js iife.js
;(function () {
  const segredo = 'receita da calda'
  console.log('Lá dentro:', segredo.length, 'letras')
})()

console.log('Cá fora:', typeof segredo)
```

O resultado:

```text saída
Lá dentro: 16 letras
Cá fora: undefined
```

Os primeiros parênteses transformam a função em um **valor**. Os últimos a **chamam**. Com seta fica assim: `(() => { ... })()`.

## Para que servia

Com `var`, tudo caía na mesma prateleira global. Cada biblioteca se embrulhava em uma IIFE para não pisar nas outras, e devolvia só o que queria mostrar:

```js modulo-antigo.js
const contador = (function () {
  let total = 0
  return {
    somar: () => ++total,
    ver: () => total,
  }
})()

contador.somar()
contador.somar()
console.log(contador.ver(), contador.total)
```

O resultado:

```text saída
2 undefined
```

Ninguém de fora alcança `total`. Esse desenho ficou conhecido como **padrão módulo**.

## O que usar hoje

| Antes, com IIFE | Hoje |
| --- | --- |
| Esconder uma variável | Um bloco `{ const x = … }` ou um módulo |
| Um arquivo que não vaza nomes | `type="module"` |
| Campo privado | `#campo` em uma classe |
| `await` no topo do arquivo | Módulos aceitam direto |

## Onde ela ainda aparece

Escolher um valor com vários passos, sem criar uma variável que muda:

```js escolha.js
const hora = 15

const saudacao = (() => {
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
})()

console.log(saudacao)
```

O resultado:

```text saída
Boa tarde
```

E para usar `await` em um arquivo que não é módulo:

```js
;(async () => {
  const dados = await buscarPedidos()
  mostrar(dados)
})()
```

> [!atencao] O ponto e vírgula da frente
>
> Se a linha anterior não termina com `;`, o parêntese da IIFE gruda nela, e o motor tenta chamar a linha de cima como função. Por isso muita gente começa com `;(`.
