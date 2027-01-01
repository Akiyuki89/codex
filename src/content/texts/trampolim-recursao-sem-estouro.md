> [!definicao]
>
> Uma função recursiva chama a si mesma. Se ela faz isso milhares de vezes, a **pilha de chamadas** enche, e o programa para com erro. O **trampolim** é uma técnica: em vez de **chamar** a próxima, a função **devolve** a próxima, e um laço do lado de fora a executa.

> [!analogia] Subir a escada ou usar o trampolim
>
> Recursão comum é descer uma escada de caixas empilhando mais uma a cada degrau: lá embaixo, ou você volta por todas, ou a pilha desaba. No **trampolim**, você pula, cai no mesmo lugar e pula de novo. Dez ou dez milhões de pulos, e os seus pés nunca estão a mais de um salto do chão.

```animacao
escada-de-caixas-ou-trampolim-js
```

## O estouro

```js estouro.js
const somaAte = (n) => (n === 0 ? 0 : n + somaAte(n - 1))

console.log(somaAte(5))
try {
  somaAte(1_000_000)
} catch (erro) {
  console.log(erro.name + ':', erro.message)
}
```

O resultado:

```text saída
15
RangeError: Maximum call stack size exceeded
```

Para somar até 5, ele abre seis chamadas. `5 +` precisa **esperar** por `somaAte(4)`, que espera por `somaAte(3)`. Com um milhão, são um milhão de contas em espera, e a memória reservada para isso acaba.

## Primeiro passo: nada em espera

Passe o total parcial adiante, para que não sobre conta nenhuma para depois:

```js cauda.js
const somaAte = (n, total = 0) => (n === 0 ? total : somaAte(n - 1, total + n))

console.log(somaAte(5))
try {
  somaAte(1_000_000)
} catch (erro) {
  console.log(erro.name + ':', erro.message)
}
```

O resultado:

```text saída
15
RangeError: Maximum call stack size exceeded
```

Agora a última coisa que a função faz é chamar a si mesma. Chama-se **recursão de cauda**. Algumas linguagens percebem isso e reaproveitam o lugar na pilha. O padrão do JavaScript prevê, mas, dos grandes motores, só o do Safari fez. No Node.js e no Chrome, o erro continua.

## O trampolim

```js trampolim.js
const trampolim = (f) => (...args) => {
  let r = f(...args)
  while (typeof r === 'function') r = r()
  return r
}

const passo = (n, total = 0) =>
  n === 0 ? total : () => passo(n - 1, total + n)

const somaAte = trampolim(passo)

console.log(somaAte(5))
console.log(somaAte(1_000_000))
```

O resultado:

```text saída
15
500000500000
```

A diferença é `() =>` na frente. `passo` não chama a próxima: devolve um **bilhete** dizendo "quando quiser, continue por aqui". Ela termina e sai da pilha. O `while` lê o bilhete, chama, recebe outro bilhete. Para `somaAte(3)`:

| Volta do laço | O que r guarda | Pilha |
| --- | --- | --- |
| Início | Bilhete para `passo(2, 3)` | Vazia |
| 1 | Bilhete para `passo(1, 5)` | Vazia |
| 2 | Bilhete para `passo(0, 6)` | Vazia |
| 3 | `6`, que não é função: acabou | Vazia |

## Quem precisa disso

Duas funções que se chamam uma à outra são difíceis de escrever como laço. Aí o trampolim rende:

```js parimpar.js
const trampolim = (f) => (...args) => {
  let r = f(...args)
  while (typeof r === 'function') r = r()
  return r
}

const ehPar = (n) => (n === 0 ? true : () => ehImpar(n - 1))
const ehImpar = (n) => (n === 0 ? false : () => ehPar(n - 1))

console.log(trampolim(ehPar)(100_001))
```

O resultado:

```text saída
false
```

Interpretadores e máquinas de estado têm esse formato.

## Na maioria das vezes, um laço

```js laco.js
function somaAte(n) {
  let total = 0
  for (let i = n; i > 0; i--) total += i
  return total
}

console.log(somaAte(1_000_000))
```

O resultado:

```text saída
500000500000
```

| | Recursão comum | Trampolim | Laço |
| --- | --- | --- | --- |
| Estoura com entrada grande | Sim | Não | Não |
| Velocidade | Boa | Mais lenta: cria uma função por passo | A melhor |
| Leitura | Clara | Exige explicação | Clara |

> [!atencao] O trampolim confunde funções com passos
>
> Ele para quando recebe algo que **não é função**. Se o resultado final do seu cálculo for uma função, ele a chamará sem querer. Nesse caso, embrulhe cada passo em um objeto, como `{ continuar: () => ... }`, e teste por ele.
