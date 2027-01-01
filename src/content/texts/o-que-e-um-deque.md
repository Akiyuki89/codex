> [!definicao]
>
> Um **deque** (*double-ended queue*, "fila de duas pontas") é uma coleção em que se pode **entrar e sair pelos dois lados**. O meio continua proibido. Uma fila e uma pilha são casos particulares dele.

> [!analogia] O trem com portas nas pontas
>
> Um vagão tem uma porta **na frente** e outra **atrás**, e nenhuma no meio. As pessoas podem subir por qualquer uma e descer por qualquer uma. Se todos sobem atrás e descem na frente, é uma **fila**. Se sobem e descem pela mesma porta, é uma **pilha**. O vagão é o mesmo: muda a regra de uso.

```animacao
vagao-de-duas-portas-js
```

## As quatro operações

```js deque.js
const vagao = []

vagao.push('Léo')
vagao.push('Ana')
vagao.unshift('Rui')
console.log(vagao)

console.log('frente:', vagao.shift(), '| fundo:', vagao.pop())
console.log(vagao)
```

O resultado:

```text saída
[ 'Rui', 'Léo', 'Ana' ]
frente: Rui | fundo: Ana
[ 'Léo' ]
```

| | Frente | Fundo |
| --- | --- | --- |
| Entrar | `unshift(x)` | `push(x)` |
| Sair | `shift()` | `pop()` |
| Olhar | `lista[0]` | `lista.at(-1)` |

| Usando só | Vira |
| --- | --- |
| `push` e `pop` | Uma [pilha](/conceitos/o-que-e-uma-pilha) |
| `push` e `shift` | Uma [fila](/conceitos/o-que-e-uma-fila) |
| As quatro | Um deque |

## Um histórico que esquece o mais velho

Novidades entram pelo fundo. O Ctrl+Z tira **do fundo**. E quando passa do limite, o mais antigo cai **pela frente**. São as duas pontas ao mesmo tempo:

```js historico.js
const LIMITE = 3
const historico = []

function anotar(acao) {
  historico.push(acao)
  if (historico.length > LIMITE) console.log('esqueceu:', historico.shift())
}

for (const a of ['abriu', 'digitou', 'colou', 'apagou']) anotar(a)
console.log('desfez:', historico.pop())
console.log(historico)
```

O resultado:

```text saída
esqueceu: abriu
desfez: apagou
[ 'digitou', 'colou' ]
```

Nem uma pilha nem uma fila fariam os dois trabalhos.

## Conferir pelas pontas

Um palíndromo se testa tirando um de cada lado:

```js pontas.js
function ehPalindromo(palavra) {
  const letras = [...palavra]
  while (letras.length > 1) {
    if (letras.shift() !== letras.pop()) return false
  }
  return true
}

console.log(ehPalindromo('arara'), ehPalindromo('uva'))
```

O resultado:

```text saída
true false
```

É um bom retrato da ideia. Para palavras longas, dois índices fazem o mesmo sem mover nada.

## Onde aparece

- **Vários trabalhadores, uma tarefa.** Cada um tira do fundo da própria lista. Quem fica sem nada **rouba** pela frente da lista de um colega. Como mexem em pontas diferentes, quase não se atrapalham.
- **[Janela deslizante](/conceitos/janela-deslizante-com-deque)**, para saber o maior dos últimos K.
- **Editores e navegadores**, com histórico limitado.

```ramos
Preciso de um deque?
Entro por um lado e saio pelo outro -> fila
Entro e saio pelo mesmo lado -> pilha
Preciso das duas pontas -> deque
```

> [!atencao] O começo do array é caro
>
> `shift` e `unshift` fazem todos os outros andarem uma casa. Até alguns milhares de itens, use o array e siga em frente. Para filas grandes, é preciso [implementar um deque](/conceitos/implementar-um-deque) em que as quatro operações sejam O(1).
