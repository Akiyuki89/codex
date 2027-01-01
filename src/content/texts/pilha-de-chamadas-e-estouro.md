> [!definicao]
>
> A **pilha de chamadas** (*call stack*) é a memória em que o motor anota as funções **em andamento**. Ao chamar uma função, põe-se um **quadro** no topo. Ao terminar, tira-se. Uma recursão funda demais enche a pilha, e o programa para com `Maximum call stack size exceeded`.

> [!analogia] Um livro dentro do outro
>
> Você lê um livro, e ele cita outro. Você **marca a página**, põe o livro na mesa e abre o segundo por cima. Este cita um terceiro: marca, empilha, abre. Ao terminar o terceiro, volta ao segundo, **na página marcada**. Se cada livro citar mais um, sem fim, a pilha bate no teto.

```animacao
livro-dentro-do-livro-js
```

## Ver a pilha crescer

```js pilha.js
function fatorial(n, nivel = 0) {
  const recuo = '  '.repeat(nivel)
  console.log(`${recuo}entra fatorial(${n})`)
  const r = n <= 1 ? 1 : n * fatorial(n - 1, nivel + 1)
  console.log(`${recuo}sai com ${r}`)
  return r
}

fatorial(4)
```

O resultado:

```text saída
entra fatorial(4)
  entra fatorial(3)
    entra fatorial(2)
      entra fatorial(1)
      sai com 1
    sai com 2
  sai com 6
sai com 24
```

No ponto mais fundo, há **quatro** quadros na pilha. O de `fatorial(4)` espera lá embaixo, com a conta `4 * ?` pela metade.

O erro de um programa mostra essa mesma pilha:

```js rastro.js
function servir() {
  montar()
}
function montar() {
  throw new Error('acabou a casquinha')
}

try {
  servir()
} catch (erro) {
  console.log(erro.stack.split('\n').slice(0, 3).map((l) => l.replace(/\(.*\//, '(')).join('\n'))
}
```

O resultado:

```text saída
Error: acabou a casquinha
    at montar (rastro.js:5:9)
    at servir (rastro.js:2:3)
```

Lê-se de cima para baixo: o erro foi em `montar`, que foi chamada por `servir`.

## O estouro

```js estouro.js
function semFim(n) {
  return semFim(n + 1)
}

try {
  semFim(0)
} catch (erro) {
  console.log(erro.name + ':', erro.message)
}

function profundidade() {
  try {
    return 1 + profundidade()
  } catch {
    return 1
  }
}
const d = profundidade()
console.log('passou de mil?', d > 1000, '| chegou a um milhão?', d > 1_000_000)
```

O resultado:

```text saída
RangeError: Maximum call stack size exceeded
passou de mil? true | chegou a um milhão? false
```

Quantas chamadas cabem? Costuma ser da ordem de **dez mil**, e varia com o navegador e com o tamanho de cada quadro. Não conte com um número.

## Por que aconteceu

| Sintoma | Causa provável |
| --- | --- |
| Estoura sempre, com qualquer entrada | Falta o caso base, ou o passo não encolhe |
| Estoura só com entrada grande | A recursão está certa, e é funda demais |
| Estoura ao gravar uma propriedade | Um setter que grava nele mesmo |
| Estoura ao percorrer um objeto | O objeto aponta para si mesmo, em círculo |

O terceiro caso confunde muita gente:

```js setter.js
class Pote {
  set sabor(valor) {
    this.sabor = valor
  }
}

try {
  new Pote().sabor = 'uva'
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
Maximum call stack size exceeded
```

`this.sabor = ...` dentro do setter chama **o próprio setter**. Guarde em outro nome, como `#sabor`.

```ramos
Estourou. E agora?
O caso base está certo? -> se não, conserte-o
A profundidade é pequena e mesmo assim estoura -> procure um círculo nos dados
A entrada é grande de verdade -> troque por um laço com pilha própria
```

> [!nao] E os setTimeout?
>
> Funções agendadas começam com a pilha **vazia**. `setTimeout(() => passo(n + 1))` não estoura, por mais vezes que se repita.

> [!atencao] Aumentar o limite não resolve
>
> O Node.js aceita `--stack-size`, e um número alto demais derruba o programa inteiro, sem erro tratável. Se a recursão é sem fim, só adia. Mude o código.
