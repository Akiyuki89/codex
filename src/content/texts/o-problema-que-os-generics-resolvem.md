> [!definicao]
>
> Um **generic** é um tipo com um **espaço em branco**, que se preenche na hora de usar. Ele resolve um problema bem específico: escrever um código **uma vez**, para muitos tipos, **sem esquecer** qual tipo entrou.

> [!analogia] O guarda-volumes
>
> Você entrega uma mala e recebe uma ficha: "mala". Entrega um capacete, e a ficha diz "capacete". O balcão é **um só** e serve para tudo. Mas a ficha diz o que é **seu**. Um balcão ruim escreveria "coisa" em todas as fichas, e, na volta, ninguém saberia o que esperar.

```animacao
ficha-do-guarda-volumes-ts
```

## Jeito 1: repetir

O Téo quer pegar o último item de uma fila. Há filas de textos e filas de números:

```ts repete.ts
function ultimoTexto(fila: string[]) {
  return fila[fila.length - 1]
}

function ultimoNumero(fila: number[]) {
  return fila[fila.length - 1]
}

console.log(ultimoTexto(['A1', 'B2']), ultimoNumero([4, 9]))
```

O resultado:

```text saída
B2 9
```

O miolo é idêntico. Uma fila de caixas pediria uma terceira cópia, e um conserto teria de ser feito em todas.

## Jeito 2: any

```ts comany.ts
function ultimo(fila: any[]) {
  return fila[fila.length - 1]
}

const codigo = ultimo(['A1', 'B2'])
//    ^?
console.log(codigo.toFixed(2))
```

O resultado:

```text saída
const codigo: any
TypeError: codigo.toFixed is not a function
```

Uma função só, e aceitou tudo. Mas `codigo` virou `any`: o conferente **esqueceu** que era texto, e o erro só apareceu com o programa rodando.

## Jeito 3: um espaço em branco

```ts generico.ts
function ultimo<T>(fila: T[]) {
  return fila[fila.length - 1]
}

const codigo = ultimo(['A1', 'B2'])
//    ^?
const peso = ultimo([4, 9])
//    ^?
console.log(codigo, peso)
```

O resultado:

```text saída
const codigo: string
const peso: number
B2 9
```

Leia assim: "para **qualquer** tipo T, recebo uma lista de T e devolvo um T". Em cada chamada, o conferente descobre quem é o T.

E o erro volta a ser pego cedo:

```ts pego.ts
function ultimo<T>(fila: T[]) {
  return fila[fila.length - 1] as T
}

ultimo([4, 9]).toUpperCase()
```

O resultado:

```text saída
pego.ts:5:16 - error TS2339: Property 'toUpperCase' does not exist on type 'number'.

5 ultimo([4, 9]).toUpperCase()
                 ~~~~~~~~~~~
```

## E o unknown?

`unknown` também aceita tudo, e é seguro. Mas na saída vem uma caixa lacrada, que precisa ser aberta com perguntas. Se você **sabe** que saiu o mesmo tipo que entrou, o generic diz isso.

| | Uma função só? | Lembra o tipo? | Pega erros? |
| --- | --- | --- | --- |
| Repetir | Não | Sim | Sim |
| `any` | Sim | Não | Não |
| `unknown` | Sim | Não | Sim, mas exige conferir |
| Generic | Sim | Sim | Sim |

## A ligação é o segredo

O que um generic faz é **ligar** duas posições: o tipo daqui é o mesmo de lá. Entrada com saída, um parâmetro com outro, um campo com um método. Se não há nada para ligar, não é preciso um generic.

> [!nao] T é só um nome
>
> Podia ser `Item` ou `Coisa`. A letra T vem de *type*. Com um parâmetro só, todo mundo entende; com três, prefira nomes inteiros.

> [!atencao] O T não existe com o programa rodando
>
> `if (T === string)` não faz sentido: a letra some junto com os outros tipos. Se a função precisa agir diferente conforme o tipo, olhe o **valor**, com `typeof`.
