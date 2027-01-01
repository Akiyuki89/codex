> [!definicao]
>
> A **call stack** (pilha de chamadas) é onde o motor anota **em que função está** e **para onde voltar** quando ela terminar. Chamou, empilha. Terminou, desempilha.

> [!analogia] As bandejas
>
> Você está preparando um sundae (bandeja 1). Falta calda: põe outra bandeja **por cima** e faz a calda (2). Falta açúcar: mais uma (3). Só dá para mexer na **de cima**. Terminou o açúcar, tira a bandeja e volta exatamente de onde parou na calda.

```animacao
bandejas-empilhadas-js
```

## Ver empilhar

```js empilhar.js
let nivel = 0
const entrar = (nome) => console.log('  '.repeat(nivel++) + '↓ ' + nome)
const sair = (nome) => console.log('  '.repeat(--nivel) + '↑ ' + nome)

function acucar() {
  entrar('açúcar')
  sair('açúcar')
}
function calda() {
  entrar('calda')
  acucar()
  sair('calda')
}
function sundae() {
  entrar('sundae')
  calda()
  sair('sundae')
}
sundae()
```

O resultado:

```text saída
↓ sundae
  ↓ calda
    ↓ açúcar
    ↑ açúcar
  ↑ calda
↑ sundae
```

O último a entrar é o **primeiro a sair**.

## Ela aparece nos erros

```js erro.js
function acucar() {
  throw new Error('acabou o açúcar')
}
function calda() {
  acucar()
}
function sundae() {
  calda()
}
sundae()
```

O resultado:

```text saída
Error: acabou o açúcar
    at acucar (erro.js:2:9)
    at calda (erro.js:5:3)
    at sundae (erro.js:8:3)
```

Leia de cima para baixo: o erro foi em `acucar`, chamada por `calda`, chamada por `sundae`. É a pilha fotografada na hora do erro.

## Estourar

```js estouro.js
function semFim(n) {
  return semFim(n + 1)
}
try {
  semFim(0)
} catch (erro) {
  console.log(erro.name, '-', erro.message)
}
```

O resultado:

```text saída
RangeError - Maximum call stack size exceeded
```

Cada chamada ocupa memória, e a pilha tem limite de alguns milhares de andares. Quase sempre a causa é uma função que chama a si mesma sem uma condição de parada.

## E o código assíncrono?

```js vazia.js
function pedir() {
  setTimeout(() => console.log('2. a pilha esvaziou, agora eu'), 0)
}
pedir()
for (let i = 0; i < 1e7; i++);
console.log('1. ainda há bandeja na pilha')
```

O resultado:

```text saída
1. ainda há bandeja na pilha
2. a pilha esvaziou, agora eu
```

Mesmo com espera **zero**, o recado só roda com a pilha **vazia**. Essa é a regra que move tudo: quem busca o próximo recado é o event loop, e ele nunca interrompe uma bandeja.

> [!atencao] A pilha é outra quando o recado roda
>
> Dentro de um `setTimeout`, `sundae` já terminou faz tempo. Por isso um `try/catch` em volta do `setTimeout` **não pega** o erro que acontece lá dentro.
