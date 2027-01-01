> [!definicao]
>
> O **`while`** repete um bloco **enquanto** a resposta for sim. Ele pergunta **antes** de cada volta. O **`do...while`** pergunta **depois**, então sempre roda pelo menos uma vez.

> [!analogia] Servir até acabar
>
> "Enquanto houver fila, atenda." A Bia não sabe se são três ou trinta. Olha a fila, atende, olha de novo. Isso é o `while`. Já a **provinha** é `do...while`: primeiro o cliente prova uma, depois ela pergunta "quer outra?". Ninguém sai sem provar.

```animacao
servir-ate-acabar-js
```

## while: pergunta antes

```js fila.js
const fila = ['Ana', 'Rui', 'Eva']

while (fila.length > 0) {
  const cliente = fila.shift()
  console.log('Atendendo', cliente, '| faltam', fila.length)
}

console.log('Fila vazia')
```

O resultado:

```text saída
Atendendo Ana | faltam 2
Atendendo Rui | faltam 1
Atendendo Eva | faltam 0
Fila vazia
```

Se a fila já começasse vazia, o bloco não rodaria nenhuma vez.

## do...while: faz, e depois pergunta

```js dado.js
const jogadas = [3, 5, 6, 2] // no lugar de um dado de verdade
let i = 0
let face

do {
  face = jogadas[i++]
  console.log('Saiu', face)
} while (face !== 6)

console.log('Ganhou uma bola extra!')
```

O resultado:

```text saída
Saiu 3
Saiu 5
Saiu 6
Ganhou uma bola extra!
```

Não dá para perguntar "saiu 6?" antes de jogar. Por isso a pergunta fica no fim.

## Quantas voltas até dobrar?

Um caso em que ninguém sabe o número antes de contar:

```js meses.js
let caixa = 1000
let meses = 0

while (caixa < 2000) {
  caixa *= 1.1
  meses++
}

console.log(meses, 'meses,', caixa.toFixed(2), 'reais')
```

O resultado:

```text saída
8 meses, 2143.59 reais
```

## O laço que nunca termina

```js
let bolas = 3
while (bolas > 0) {
  console.log('servindo')
  // esqueci de escrever bolas--
}
```

Ninguém diminui `bolas`, então a resposta é "sim" para sempre. No Node.js, aperte **Ctrl + C**. No navegador, a aba congela: nem clique, nem rolagem. Feche a aba.

Uma trava de segurança para quando a condição vem de fora:

```js trava.js
let tentativas = 0
while (true) {
  tentativas++
  if (tentativas >= 1000) break
}
console.log('Parei em', tentativas)
```

O resultado:

```text saída
Parei em 1000
```

| Sei quantas voltas? | Use |
| --- | --- |
| Sim, um número | `for` |
| Sim, uma por item | `for...of` |
| Não, até algo acontecer | `while` |
| Não, e pelo menos uma | `do...while` |

> [!atencao] Não use while para esperar o tempo passar
>
> Um laço que fica perguntando "já passou 1 segundo?" ocupa o programa todo, e nada mais acontece. Para esperar, existe `setTimeout`.
