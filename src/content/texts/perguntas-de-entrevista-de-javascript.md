> [!definicao]
>
> As perguntas que mais se repetem, com uma **resposta curta**. Use para conferir o que sabe, e não para decorar: a segunda pergunta é sempre "**por quê?**".

> [!analogia] A prova de direção
>
> Ninguém passa recitando o manual. O examinador quer ver você **olhar no espelho, dar a seta e fazer a curva**. Na entrevista, vale mais um exemplo simples bem explicado do que três definições.

```animacao
prova-de-direcao-js
```

## Linguagem

| Pergunta | Resposta curta |
| --- | --- |
| `var`, `let` e `const`? | `var` vale na função e aparece antes como `undefined`; `let` e `const` valem no bloco. `const` não troca o valor, e o objeto dentro dele pode mudar |
| `==` ou `===`? | `==` converte os tipos antes de comparar; `===`, não |
| `null` ou `undefined`? | `undefined`: ninguém pôs nada. `null`: alguém pôs vazio de propósito |
| O que é hoisting? | Declarações são conhecidas antes de o código rodar. Funções já funcionam; `let` e `const` dão erro até a linha deles |
| O que é uma closure? | Uma função que lembra das variáveis do lugar onde nasceu, mesmo depois que ele terminou |
| Como o `this` é decidido? | Por **como** a função é chamada. Setas não têm o seu: usam o de fora |
| O que é o protótipo? | O objeto em que se procura o que falta no primeiro. `class` é uma escrita mais confortável disso |
| Valor ou referência? | Primitivos são copiados; de objetos, copia-se o endereço |

## Assíncrono

| Pergunta | Resposta curta |
| --- | --- |
| O que é o event loop? | O ciclo que, com a pilha vazia, pega o próximo recado e executa |
| Por que a Promise roda antes do `setTimeout`? | Ela usa a fila de microtarefas, esvaziada antes da próxima tarefa |
| `all` ou `allSettled`? | Tudo ou nada; ou um relatório de cada um |
| Como cancelar um `fetch`? | Com `AbortController`, passando o `signal` |
| JavaScript é multithread? | O seu código roda em uma linha; workers criam outras |

## Navegador

| Pergunta | Resposta curta |
| --- | --- |
| O que é delegação de eventos? | Um ouvinte no pai, aproveitando que o evento sobe |
| `localStorage` ou cookie? | O primeiro fica no navegador; o cookie vai em todo pedido, e pode ser `HttpOnly` |
| O que é CORS? | O servidor dizendo que outros sites podem ler a resposta. Quem impede é o navegador |
| Como evitar XSS? | `textContent` no lugar de `innerHTML`, conteúdo escapado e CSP |
| O que faz uma página travar? | Tarefas longas na linha principal: dividir ou mandar a um worker |

## "O que imprime?"

```js classica.js
for (var i = 0; i < 3; i++) setTimeout(() => process.stdout.write(i + ' '))
for (let j = 0; j < 3; j++) setTimeout(() => process.stdout.write(j + ' '))
```

O resultado:

```text saída
3 3 3 0 1 2 
```

Com `var` há **uma** variável, que já vale 3 quando os recados rodam. Com `let`, **uma por volta**.

## "Escreva na hora"

```js escreva.js
// 1. contar quantas vezes cada item aparece
const contar = (lista) =>
  lista.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map())

// 2. achatar qualquer profundidade
const achatar = (x) => (Array.isArray(x) ? x.flatMap(achatar) : [x])

// 3. debounce
const debounce = (f, ms) => {
  let id
  return (...a) => { clearTimeout(id); id = setTimeout(f, ms, ...a) }
}

// 4. é um palíndromo?
const palindromo = (t) => {
  const limpo = t.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')
  return limpo === [...limpo].reverse().join('')
}

console.log(contar(['uva', 'coco', 'uva']))
console.log(achatar([1, [2, [3, [4]]]]))
console.log(palindromo('A base do teto desaba'))
```

O resultado:

```text saída
Map(2) { 'uva' => 2, 'coco' => 1 }
[ 1, 2, 3, 4 ]
true
```

Antes de escrever, **pergunte**: a lista pode vir vazia? Há maiúsculas? Qual o tamanho? Depois, teste um caso em voz alta e diga o custo.

## Como responder bem

- **Uma frase, um exemplo, um limite**: "uso closure para guardar um contador; cuidado para ela não segurar dados grandes".
- Não sabe? "Nunca usei. Pelo nome, imagino que… Eu conferiria no MDN."
- Leve **perguntas suas**: como vocês testam? Quem revisa o código?

> [!atencao] Decorar a resposta bonita
>
> "Closure é o ambiente léxico da função" não convence se a pergunta seguinte for "e onde você usou?". Tenha **um caso seu** para cada tema, mesmo que seja de um projeto de estudo.
