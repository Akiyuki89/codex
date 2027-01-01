> [!definicao]
>
> **Precedência** é a regra que decide **qual conta vem primeiro** quando há vários sinais juntos. É a mesma ideia da escola: em `2 + 3 * 4`, primeiro a multiplicação.

> [!analogia] A fila do balcão
>
> Na sorveteria há prioridade: primeiro idosos, depois crianças, depois os outros. Não importa quem chegou antes. Entre duas crianças, vale a ordem de chegada. E quem está com o **crachá dourado** (os parênteses) passa na frente de todos.

```animacao
fila-com-prioridade-js
```

## A mesma conta, duas respostas

```js contas.js
console.log(2 + 3 * 4)
console.log((2 + 3) * 4)
console.log(10 - 4 - 3)
console.log(2 ** 3 ** 2)
```

O resultado:

```text saída
14
20
3
512
```

Na terceira, os dois sinais têm a mesma força, e a leitura vai da esquerda para a direita: `6 - 3`. A potência é a exceção, e vai da **direita para a esquerda**: `3 ** 2` é 9, e `2 ** 9` é 512.

## A ordem que você precisa reconhecer

| Ordem | Grupo | Sinais |
| --- | --- | --- |
| 1 | Parênteses | `( )` |
| 2 | Acesso e chamada | `a.b` `a[0]` `f()` `?.` |
| 3 | Sozinhos | `!` `typeof` `++` `-x` |
| 4 | Potência | `**` |
| 5 | Vezes e divisão | `*` `/` `%` |
| 6 | Mais e menos | `+` `-` |
| 7 | Comparação | `<` `>` `<=` `>=` |
| 8 | Igualdade | `===` `!==` |
| 9 | E | `&&` |
| 10 | OU e ausência | `\|\|` `??` |
| 11 | Ternário e atribuição | `? :` `=` `+=` |

Repare na lógica: primeiro as **contas**, depois as **comparações**, depois as **junções**, e por último **guardar**. Por isso esta linha funciona sem parênteses:

```js frete.js
const total = 90
const cupom = 15
const clienteVip = false

const freteGratis = total - cupom >= 80 || clienteVip
console.log(freteGratis)
```

O resultado:

```text saída
false
```

## Três tropeços

```js tropecos.js
const sabor = 'uva'
console.log(!sabor === 'coco')
console.log(!(sabor === 'coco'))

console.log('Total: ' + 5 + 3)
console.log('Total: ' + (5 + 3))

console.log(1 < 5 < 3)
```

O resultado:

```text saída
false
true
Total: 53
Total: 8
true
```

- `!sabor` foi feito antes da comparação e virou `false === 'coco'`.
- O `+` colou o 5 antes de somar.
- `1 < 5` deu `true`, e `true < 3` virou `1 < 3`. Para "entre", escreva `n > 1 && n < 3`.

> [!atencao] Parênteses são de graça
>
> Eles não deixam o programa mais lento. Se você precisou parar para pensar na ordem, a próxima pessoa também vai. Escreva os parênteses.
