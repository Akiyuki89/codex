> [!definicao]
>
> **`typeof`** é um operador que responde, em texto, **que tipo de valor** está ali. Não é função: escreva `typeof x`, sem precisar de parênteses.

> [!analogia] A etiqueta da embalagem
>
> A Bia recebe caixas do fornecedor e lê a etiqueta: "fruta", "leite", "embalagem". Ajuda muito. Mas o fornecedor tem dois vícios antigos: caixa **vazia** vem com etiqueta "embalagem", e caixa de **sortidos** também. Nesses dois casos, ela abre e olha.

```animacao
etiqueta-que-engana-js
```

## Todas as respostas possíveis

```js tipos.js
console.log(typeof 'uva')
console.log(typeof 8)
console.log(typeof 8n)
console.log(typeof true)
console.log(typeof undefined)
console.log(typeof Symbol('x'))
console.log(typeof { nome: 'Bia' })
console.log(typeof (() => {}))
```

O resultado:

```text saída
string
number
bigint
boolean
undefined
symbol
object
function
```

Oito respostas, e não há outras. Sete são tipos da linguagem. A última, `function`, é um favor: por dentro, função também é objeto.

## Os dois que enganam

```js engana.js
console.log(typeof null)
console.log(typeof ['uva', 'coco'])
console.log(typeof NaN)
```

O resultado:

```text saída
object
object
number
```

- `null` responde `object`. É um erro da primeira versão, mantido para não quebrar sites antigos.
- Uma lista responde `object`. Está certo, mas não ajuda.
- `NaN`, "não é um número", é do tipo number. Parece piada.

## A pergunta certa para cada caso

| Quero saber se é | Pergunto |
| --- | --- |
| Texto | `typeof v === 'string'` |
| Número de verdade | `Number.isFinite(v)` |
| Inteiro | `Number.isInteger(v)` |
| Lista | `Array.isArray(v)` |
| Vazio | `v == null` |
| Objeto | `typeof v === 'object' && v !== null` |
| Data | `v instanceof Date` |
| Função | `typeof v === 'function'` |

## Uso do dia a dia

Uma função que aceita um sabor ou vários:

```js sabores.js
function listar(sabores) {
  const lista = Array.isArray(sabores) ? sabores : [sabores]
  return lista.join(', ')
}

console.log(listar('uva'))
console.log(listar(['uva', 'coco']))
```

O resultado:

```text saída
uva
uva, coco
```

## Perguntar por algo que talvez nem exista

`typeof` tem um superpoder: não dá erro com nomes desconhecidos.

```js existe.js
console.log(typeof naoExiste)
console.log(naoExiste)
```

O resultado:

```text saída
undefined
ReferenceError: naoExiste is not defined
```

> [!atencao] Compare com a palavra certa
>
> `typeof v === 'strig'` nunca será verdadeiro, e nenhum aviso aparece: é só uma comparação de textos. Um linter ou o TypeScript pegam esse erro por você.
