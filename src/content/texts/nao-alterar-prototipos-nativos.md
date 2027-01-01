> [!definicao]
>
> Como todas as listas dividem o mesmo apoio, dá para pôr um método novo em `Array.prototype`, e **todas** passam a tê-lo. Funciona. E é uma das poucas coisas em que quase todo mundo concorda: **não faça**.

> [!analogia] Trocar a placa da rua
>
> Você acha o nome da sua rua feio e troca a placa. Para você, ficou ótimo. Mas o **carteiro**, a **ambulância** e os vizinhos usam a mesma placa. E, quando a prefeitura resolver pôr uma placa oficial, haverá duas, dizendo coisas diferentes.

```animacao
trocar-a-placa-js
```

## O que acontece

```js estrago.js
Array.prototype.ultimo = function () {
  return this[this.length - 1]
}

const sabores = ['uva', 'coco']
console.log(sabores.ultimo())

for (const i in sabores) console.log('chave:', i)
```

O resultado:

```text saída
coco
chave: 0
chave: 1
chave: ultimo
```

O método novo apareceu no meio de um `for...in` de outra pessoa.

## Quando dois têm a mesma ideia

```js briga.js
// biblioteca A
Array.prototype.primeiro = function () {
  return this[0]
}

// biblioteca B, carregada depois
Array.prototype.primeiro = function (n) {
  return this.slice(0, n)
}

console.log(['uva', 'coco'].primeiro())
```

O resultado:

```text saída
[ 'uva', 'coco' ]
```

A biblioteca A esperava `'uva'` e recebe uma lista. Nenhuma das duas está errada sozinha.

Isso já mudou a história da linguagem. Uma biblioteca antiga, a MooTools, tinha posto `flatten` em todas as listas, com um comportamento próprio. Quando o JavaScript quis criar um método oficial com esse nome, sites que ninguém mais mantinha quebrariam. Por isso ele se chama **`flat`**.

## Faça assim

```js funcao.js
const ultimo = (lista) => lista.at(-1)

console.log(ultimo(['uva', 'coco']))
```

O resultado:

```text saída
coco
```

| Em vez de | Faça |
| --- | --- |
| `texto.capitalizar()` em `String.prototype` | `capitalizar(texto)` |
| `lista.embaralhar()` em `Array.prototype` | `embaralhar(lista)` |
| Um tipo de lista com regras próprias | Uma classe que **guarda** uma lista |

A função solta tem outra vantagem: o `import` mostra de onde ela veio.

## A exceção

O **polyfill** põe um método que **já é oficial** e falta em um navegador antigo. Ele confere antes e copia a especificação:

```js
if (!Array.prototype.at) {
  Array.prototype.at = /* igual ao oficial */
}
```

> [!atencao] Vale também para objetos de bibliotecas
>
> Trocar um método de uma biblioteca para "consertar" um defeito quebra na próxima atualização, sem aviso. Prefira reportar o defeito, ou embrulhar a biblioteca em uma função sua.
