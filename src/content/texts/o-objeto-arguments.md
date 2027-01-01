> [!definicao]
>
> **`arguments`** é um objeto que aparece sozinho dentro de toda `function`. Ele guarda **todos os valores** passados na chamada, até os que não têm um parâmetro com nome.

> [!analogia] A sacola do entregador
>
> O entregador traz os dois itens que você pediu e uma **sacola** com tudo o que veio na encomenda, até o brinde que ninguém esperava. A sacola é o `arguments`. Só que ela não tem divisórias nem etiquetas: serve para conferir, e dá trabalho para organizar.

```animacao
sacola-do-entregador-js
```

## Ver a sacola

```js sacola.js
function receber(primeiro) {
  console.log('primeiro:', primeiro)
  console.log('quantos:', arguments.length)
  console.log('último:', arguments[arguments.length - 1])
}

receber('uva', 'coco', 'brinde')
```

O resultado:

```text saída
primeiro: uva
quantos: 3
último: brinde
```

A linguagem não reclama de argumentos a mais nem a menos. Os que sobram vão para a sacola; os que faltam viram `undefined`.

## Parece lista, e não é

```js parece.js
function somar() {
  console.log(Array.isArray(arguments))
  return arguments.map((n) => n)
}

somar(1, 2)
```

O resultado:

```text saída
false
TypeError: arguments.map is not a function
```

Ele tem `length` e posições, e mais nada. Isso se chama **array-like**, "parecido com lista". Para virar lista de verdade: `Array.from(arguments)`.

## O jeito de hoje

```js hoje.js
const somar = (...numeros) => numeros.reduce((a, b) => a + b, 0)
console.log(somar(1, 2, 3))
```

O resultado:

```text saída
6
```

| | `arguments` | `...args` |
| --- | --- | --- |
| É uma lista | Não | Sim |
| Funciona na seta | Não | Sim |
| Mostra, na assinatura, que aceita vários | Não | **Sim** |
| Pode pegar só o resto | Não | Sim |

## A seta empresta o do vizinho

```js seta.js
function fora() {
  const dentro = () => arguments[0]
  return dentro('valor da seta')
}

console.log(fora('valor de fora'))
```

O resultado:

```text saída
valor de fora
```

A seta não tem `arguments`, então usou o da função em volta. O resultado engana quem não sabe disso.

> [!nao] Quantos parâmetros a função espera?
>
> `receber.length` responde `1`, o número de parâmetros com nome. Bibliotecas usam essa informação para decidir como chamar a sua função.

> [!atencao] Você só precisa reconhecer
>
> Código de antes de 2015 usa `arguments` em todo canto. Entenda quando encontrar e escreva `...args` no que for seu.
