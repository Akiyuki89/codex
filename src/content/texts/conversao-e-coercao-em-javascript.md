> [!definicao]
>
> **Conversão** é quando *você* muda o tipo de um valor: `Number('5')`. **Coerção** é quando a *linguagem* muda por conta própria, para uma conta fazer sentido: em `'5' - 1`, ela transforma o texto em número sem perguntar.

> [!analogia] O ajudante prestativo demais
>
> O ajudante novo nunca diz "não entendi". Pediram "duas bolas **mais** um guardanapo escrito 3"? Ele cola o guardanapo nas bolas e entrega "23". Pediram "guardanapo 5 **menos** 1"? Ele lê o guardanapo, faz a conta e diz "4". Sempre entrega alguma coisa, e nem sempre o que você queria.

```animacao
ajudante-prestativo-js
```

## O sinal de mais é diferente

```js sinais.js
console.log('5' + 1)
console.log('5' - 1)
console.log('5' * '2')
console.log(1 + 2 + '3')
console.log('1' + 2 + 3)
```

O resultado:

```text saída
51
4
10
33
123
```

A regra cabe em duas linhas:

- **`+` com algum texto**: vira colagem.
- **Qualquer outro sinal** (`-`, `*`, `/`): vira conta, e os textos viram números.

As duas últimas mostram que a conta anda da **esquerda para a direita**. Em `1 + 2 + '3'`, primeiro dá `3`, depois cola.

## As três conversões que você escreve

```js converter.js
console.log(Number('8'), Number('oito'), Number(true), Number(null), Number(undefined))
console.log(String(8), String(null), String([1, 2]))
console.log(Boolean(''), Boolean('0'), Boolean(0), Boolean([]))
```

O resultado:

```text saída
8 NaN 1 0 NaN
8 null 1,2
false true false true
```

| Valor | `Number` | `String` | `Boolean` |
| --- | --- | --- | --- |
| `'8'` | `8` | `'8'` | `true` |
| `''` | `0` | `''` | `false` |
| `true` | `1` | `'true'` | `true` |
| `null` | `0` | `'null'` | `false` |
| `undefined` | `NaN` | `'undefined'` | `false` |
| `[]` | `0` | `''` | `true` |

## Atalhos que você vai ver no código alheio

| Atalho | Igual a |
| --- | --- |
| `+texto` | `Number(texto)` |
| `valor + ''` | `String(valor)` |
| `!!valor` | `Boolean(valor)` |

Funcionam. Em código compartilhado, a forma por extenso conta a intenção.

## As esquisitices famosas

```js esquisito.js
console.log([] + [])
console.log([] + {})
console.log([1, 2] + [3, 4])
```

O resultado:

```text saída

[object Object]
1,23,4
```

A primeira linha saiu **vazia**. Ao ver `+`, a linguagem transformou as listas em textos e colou. Ninguém escreve isso de propósito. Acontece quando uma variável que devia ser número chega como lista.

> [!atencao] "undefined" escrito na tela
>
> Se aparecer "Olá, undefined!" ou "Total: NaN" no seu site, houve coerção de um valor que faltava. Não conserte a frase: descubra por que o valor não chegou.
