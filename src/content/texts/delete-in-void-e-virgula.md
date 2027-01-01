> [!definicao]
>
> São quatro operadores escritos com palavras ou com vírgula. **`delete`** e **`in`** mexem com as chaves de um objeto. **`void`** e a **vírgula** aparecem quase só em código gerado por ferramentas.

> [!analogia] O quadro do cardápio
>
> **delete** é arrancar a plaquinha "menta" do quadro. **in** é perguntar "existe uma plaquinha de menta?", mesmo que o preço esteja em branco. **void** é fazer a receita e jogar o papel no lixo. A **vírgula** é "lave, seque e **me dê o copo**": três tarefas, e só o copo chega à sua mão.

```animacao
plaquinha-do-cardapio-js
```

## delete: tirar a plaquinha

```js delete.js
const precos = { uva: 8, menta: 9 }

delete precos.menta
console.log(precos)

const sabores = ['uva', 'coco', 'menta']
delete sabores[1]
console.log(sabores, sabores.length)
```

O resultado:

```text saída
{ uva: 8 }
[ 'uva', <1 empty item>, 'menta' ] 3
```

Com objeto, perfeito. Com lista, ele deixa um **buraco**, e o tamanho não muda. Para listas, use `splice` ou `filter`.

Uma forma que não mexe no original:

```js semela.js
const precos = { uva: 8, menta: 9 }
const { menta, ...semMenta } = precos

console.log(semMenta, precos)
```

O resultado:

```text saída
{ uva: 8 } { uva: 8, menta: 9 }
```

## in: a plaquinha existe?

```js in.js
const precos = { uva: 8, menta: undefined }

console.log('menta' in precos, precos.menta !== undefined)
console.log('coco' in precos)
console.log('toString' in precos, Object.hasOwn(precos, 'toString'))
```

O resultado:

```text saída
true false
false
true false
```

A primeira linha mostra a diferença: a chave **existe**, só não tem valor. A última mostra um cuidado: `in` enxerga também o que foi **herdado**. Para perguntar só pelo que é do próprio objeto, use `Object.hasOwn`.

## void e vírgula: só reconhecer

```js raros.js
console.log(void 'qualquer coisa')
console.log((1, 2, 'copo'))
```

O resultado:

```text saída
undefined
copo
```

| Você viu | Quer dizer |
| --- | --- |
| `void 0` | `undefined`, escrito de um jeito curto por um compactador |
| `void tarefa()` | "Sei que isto devolve uma Promise e não vou esperar" |
| `for (i = 0, j = 9; ...)` | Duas preparações no mesmo laço |
| `return a(), b` | Código compactado. Ninguém escreve assim |

> [!atencao] Apagar não é pôr undefined
>
> `precos.menta = undefined` mantém a chave: ela ainda aparece em `Object.keys` e em `in`. Quando a chave não deve existir, `delete` ou o resto com `...`.
