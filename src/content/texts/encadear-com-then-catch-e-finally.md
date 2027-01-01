> [!definicao]
>
> **`then`** diz o que fazer quando a Promise se cumpre. **`catch`**, quando é rejeitada. **`finally`** roda nos dois casos. Cada um devolve **outra Promise**, e por isso dá para encadear.

> [!analogia] A esteira
>
> O pote passa por uma esteira. Cada pessoa recebe o que a anterior entregou, faz a sua parte e passa adiante. Quebrou o pote? Ele cai em um **trilho lateral** que pula todas as estações até a do **conserto** (`catch`). No fim, alguém **limpa a esteira**, tenha dado certo ou não (`finally`).

```animacao
esteira-de-potes-js
```

## A esteira andando

```js esteira.mjs
Promise.resolve(3)
  .then((bolas) => bolas * 8)
  .then((preco) => `R$ ${preco}`)
  .then((texto) => console.log(texto))
  .finally(() => console.log('esteira limpa'))
```

O resultado:

```text saída
R$ 24
esteira limpa
```

## Devolver uma Promise

Se um passo demora, **devolva** a Promise dele. A esteira espera:

```js demora.mjs
const buscarPreco = (sabor) =>
  new Promise((ok) => setTimeout(ok, 10, { uva: 8, coco: 9 }[sabor]))

buscarPreco('uva')
  .then((uva) => buscarPreco('coco').then((coco) => uva + coco))
  .then((total) => console.log('com return:', total))

Promise.resolve()
  .then(() => {
    buscarPreco('uva')   // esqueci o return
  })
  .then((preco) => console.log('sem return:', preco))
```

O resultado:

```text saída
sem return: undefined
com return: 17
```

Esquecer o `return` é o erro clássico. O passo seguinte não espera e recebe `undefined`.

## O trilho do erro

```js erro.mjs
Promise.resolve('figo')
  .then((sabor) => {
    throw new Error(`Não temos ${sabor}`)
  })
  .then(() => console.log('este é pulado'))
  .catch((erro) => {
    console.log('consertei:', erro.message)
    return 'uva'
  })
  .then((sabor) => console.log('segue com', sabor))
```

O resultado:

```text saída
consertei: Não temos figo
segue com uva
```

Depois do `catch`, a esteira **volta ao normal**, com o valor que ele devolver. Se o problema não tem conserto ali, lance de novo: `throw erro`.

## Onde pôr o catch

| Escrita | Pega erro de |
| --- | --- |
| `.then(f).catch(g)` | A Promise original **e** `f` |
| `.then(f, g)` | Só a Promise original |
| `.catch(g).then(f)` | Só a original; `f` roda com o valor do conserto |

Na dúvida, **um `catch` no fim**.

> [!atencao] finally não recebe nada
>
> `finally(() => ...)` não sabe se deu certo nem qual é o valor, e o que você devolve nele é ignorado. Ele serve para esconder o "carregando…" e fechar o que foi aberto. Só uma coisa o atravessa: se ele **lançar** um erro, esse erro toma o lugar do resultado.
