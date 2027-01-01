> [!definicao]
>
> Em JavaScript, uma função é um **valor**, como um número ou um texto. Dá para criá-la com nome (**declaração**), guardá-la em uma variável (**expressão**) ou usá-la na hora, sem nome nenhum (**anônima**).

> [!analogia] A receita no mural, na gaveta e no papelzinho
>
> A **declaração** é a receita no mural: todo mundo vê desde cedo. A **expressão** é a receita na **gaveta com etiqueta**: só dá para usar depois que alguém a guardou lá. A **anônima** é o papelzinho entregue na mão do ajudante: "faz isto agora". Ninguém dá título a um papelzinho.

```animacao
receita-no-mural-js
```

## As três formas

```js formas.js
console.log(somar(2, 3)) // usada antes de aparecer

function somar(a, b) {
  return a + b
}

const subtrair = function (a, b) {
  return a - b
}

console.log(subtrair(5, 2))

console.log([1, 2, 3].map(function (n) {
  return n * 10
}))
```

O resultado:

```text saída
5
3
[ 10, 20, 30 ]
```

- `somar` é **declaração**: o motor a conhece antes de começar a rodar.
- `subtrair` é **expressão**: a função foi guardada em uma variável.
- A do `map` é **anônima**: nasce, trabalha e some.

Com a expressão, chamar cedo demais dá erro:

```js cedo.js
console.log(subtrair(5, 2))
const subtrair = (a, b) => a - b
```

O resultado:

```text saída
ReferenceError: Cannot access 'subtrair' before initialization
```

## Função é um valor

```js valor.js
const ola = (nome) => `Oi, ${nome}`

const apelido = ola // sem parênteses: a função, e não o resultado
console.log(apelido('Léo'))

const tarefas = [() => 'lavar', () => 'secar']
console.log(tarefas[1]())
console.log(typeof ola)
```

O resultado:

```text saída
Oi, Léo
secar
function
```

Repare nos parênteses. `ola` é a **receita**. `ola('Léo')` é o **bolo pronto**.

## O erro dos parênteses a mais

```js
botao.addEventListener('click', salvar) // entrega a receita
botao.addEventListener('click', salvar()) // assa agora e entrega o bolo
```

Na segunda linha, `salvar` roda **na hora**, e não no clique. O que vai para o botão é o que ela devolveu, quase sempre `undefined`.

| | Declaração | Expressão |
| --- | --- | --- |
| Escrita | `function f() {}` | `const f = () => {}` |
| Usar antes da linha | Pode | Não pode |
| Trocar por outra sem querer | Pode acontecer | `const` impede |
| Boa para | Funções principais do arquivo | Callbacks e funções pequenas |

> [!atencao] Dê nome mesmo às pequenas
>
> Quando algo quebra, o erro mostra o nome da função. `at calcularFrete` ajuda. `at <anonymous>` não diz nada. Guardar em um `const` já resolve: a função herda o nome da variável.
