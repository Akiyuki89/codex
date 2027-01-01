> [!definicao]
>
> Uma **Promise** é um objeto que representa um resultado que **ainda não chegou**. Ela começa **pendente** e termina de um de dois jeitos: **cumprida**, com um valor, ou **rejeitada**, com um erro.

> [!analogia] A senha da lanchonete
>
> Você paga e recebe uma **senha**, na hora. Ela não é o lanche: é a garantia de uma resposta. Ou chamam o número com o lanche pronto, ou avisam que o pão acabou. Depois de chamada, a senha não volta a ficar "esperando".

```animacao
senha-da-lanchonete-js
```

## Olhar para ela

```js estados.js
const pendente = new Promise(() => {})
const cumprida = Promise.resolve('sorvete de uva')
const rejeitada = Promise.reject(new Error('acabou a uva'))
rejeitada.catch(() => {})

console.log(pendente)
console.log(cumprida)
console.log(rejeitada.constructor.name)

console.log(await cumprida)
```

```text saída
Promise { <pending> }
Promise { 'sorvete de uva' }
Promise
sorvete de uva
```

Viu `Promise { <pending> }` no console? É o aviso mais comum de quem começa: você imprimiu a **senha**, e não o lanche. Faltou um `await`.

## Os caminhos possíveis

| Estado | Nome em inglês | O que tem dentro |
| --- | --- | --- |
| Pendente | `pending` | Nada ainda |
| Cumprida | `fulfilled` | Um valor |
| Rejeitada | `rejected` | Um erro |

Cumprida ou rejeitada, ela está **decidida** (*settled*). E fica assim para sempre:

```js uma-vez.js
const p = new Promise((resolve, reject) => {
  resolve('primeiro')
  resolve('segundo')
  reject(new Error('tarde demais'))
})

console.log(await p)
console.log(await p, '— pode perguntar de novo')
```

O resultado:

```text saída
primeiro
primeiro — pode perguntar de novo
```

Só a **primeira** resposta vale. E perguntar duas vezes não repete o trabalho: a resposta está guardada.

## Ela começa sozinha

```js comeca.js
console.log('1. antes')
const p = new Promise((resolve) => {
  console.log('2. já estou trabalhando')
  resolve()
})
console.log('3. depois')
await p
```

O resultado:

```text saída
1. antes
2. já estou trabalhando
3. depois
```

A Promise não espera você pedir. Quando você a recebe, o trabalho **já começou**. Guardar uma Promise em uma variável não adia nada; para adiar, guarde uma **função** que a cria.

> [!nao] Resolvida é igual a cumprida?
>
> Quase. Uma Promise pode ser resolvida **com outra Promise**, e aí fica amarrada a ela, ainda pendente. No dia a dia, as pessoas usam as duas palavras como sinônimos.

> [!atencao] Rejeição sem ninguém ouvindo derruba o programa
>
> No Node.js, uma Promise rejeitada que ninguém trata **encerra o processo**. No navegador, vira um erro vermelho no console. Toda Promise precisa de alguém esperando por ela, com `await` dentro de um `try` ou com `.catch`.
