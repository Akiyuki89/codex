> [!definicao]
>
> Ao escrever um objeto, a linguagem oferece **atalhos**: repetir menos nomes, escrever métodos mais curtos e **calcular** o nome da chave na hora.

> [!analogia] O formulário que se preenche
>
> Na ficha há "sabor: ____". Se você já segura um papel chamado *sabor*, basta grudá-lo na ficha: ninguém copia o nome duas vezes. E quando o **nome do campo** também varia ("nota de ____"), você deixa um espaço no próprio título do campo. É a chave computada.

```animacao
ficha-com-campo-livre-js
```

## Nome igual: escreva uma vez

```js curto.js
const sabor = 'uva'
const bolas = 2

const longo = { sabor: sabor, bolas: bolas }
const pedido = { sabor, bolas, calda: false }

console.log(pedido)
```

O resultado:

```text saída
{ sabor: 'uva', bolas: 2, calda: false }
```

## Métodos sem function

```js metodo.js
const caixa = {
  total: 0,
  vender(valor) {
    this.total += valor
    return this.total
  },
}

caixa.vender(8)
console.log(caixa.vender(5))
```

O resultado:

```text saída
13
```

## A chave vem de uma variável

Com **colchetes**, a linguagem calcula o que está dentro e usa como nome:

```js computada.js
const campo = 'preco'
const novo = { [campo]: 8, [`${campo}Antigo`]: 10 }
console.log(novo)

const form = { nome: 'Léo', idade: 9 }
const mudar = (estado, chave, valor) => ({ ...estado, [chave]: valor })
console.log(mudar(form, 'idade', 10))
```

O resultado:

```text saída
{ preco: 8, precoAntigo: 10 }
{ nome: 'Léo', idade: 10 }
```

`mudar` serve para **qualquer** campo do formulário. Sem os colchetes, criaria uma chave chamada literalmente "chave".

A leitura funciona do mesmo jeito: `form[campo]` usa o valor da variável; `form.campo` procura uma propriedade chamada "campo".

## Incluir só quando fizer sentido

```js condicional.js
const montar = (sabor, cupom) => ({
  sabor,
  ...(cupom && { cupom }),
})

console.log(montar('uva', 'VERAO10'))
console.log(montar('uva'))
```

O resultado:

```text saída
{ sabor: 'uva', cupom: 'VERAO10' }
{ sabor: 'uva' }
```

Quando `cupom` falta, espalha-se `undefined`, que não acrescenta nada.

| Escrita | Resultado |
| --- | --- |
| `{ sabor }` | `{ sabor: sabor }` |
| `{ [x]: 1 }` | Chave com o **valor** de `x` |
| `{ 'preço final': 9 }` | Chave com espaço, entre aspas |
| `{ vender() {} }` | Método |

> [!atencao] Toda chave vira texto
>
> `{ [1]: 'a' }` tem a chave `"1"`. E um objeto usado como chave vira `"[object Object]"`, igual para todos. Quando precisar de chaves que não são texto, use `Map`.
