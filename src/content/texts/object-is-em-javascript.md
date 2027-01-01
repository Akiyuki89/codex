> [!definicao]
>
> **`Object.is(a, b)`** responde se dois valores são **exatamente o mesmo valor**. É quase igual a `===`. A diferença está em dois cantos escuros da matemática do computador.

> [!analogia] O perito
>
> Os três iguais são um bom porteiro. Mas há dois convidados que o confundem: o **NaN**, que nega ser ele mesmo no espelho, e os **gêmeos zero**, o `0` e o `-0`, que parecem um só. Para eles, chama-se o **perito**, que olha a digital.

```animacao
perito-da-digital-js
```

## Os dois casos

```js casos.js
console.log(NaN === NaN, Object.is(NaN, NaN))
console.log(0 === -0, Object.is(0, -0))
console.log('uva' === 'uva', Object.is('uva', 'uva'))
```

O resultado:

```text saída
false true
true false
true true
```

Em todo o resto, os dois concordam.

## De onde vem um zero negativo

De contas comuns, e você nem percebe:

```js zero.js
console.log(Math.round(-0.4))
console.log(-5 * 0)
console.log(String(-0))
```

O resultado:

```text saída
-0
-0
0
```

Ele guarda a informação "cheguei a zero vindo do lado negativo". No dia a dia, ignore. Se `-0` aparecer na sua tela, some zero: `-0 + 0` dá `0`.

## Quem usa qual regra

```js quem.js
const lista = [1, NaN, 3]

console.log(lista.indexOf(NaN))
console.log(lista.includes(NaN))
console.log(new Set([NaN, NaN, 0, -0]).size)
```

O resultado:

```text saída
-1
true
2
```

| Regra | NaN igual a NaN? | 0 igual a -0? | Quem usa |
| --- | --- | --- | --- |
| `===` | Não | Sim | `indexOf`, `switch` |
| `Object.is` | Sim | Não | React, para saber se um estado mudou |
| Mista | Sim | Sim | `includes`, `Map`, `Set` |

O `Set` ficou com 2 itens: um NaN e um zero.

> [!atencao] Não troque todos os ===
>
> `Object.is` em todo lugar deixa o código mais comprido e surpreende quem espera que `0` e `-0` sejam iguais. Para procurar NaN, `Number.isNaN` diz melhor o que você quer.
