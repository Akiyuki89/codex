> [!definicao]
>
> **Currying** é escrever uma função de modo que ela receba **um argumento por vez**. Enquanto falta algum, ela devolve **outra função**, que espera o próximo. Quando chega o último, sai o resultado. O nome vem do matemático Haskell Curry.

> [!analogia] Três balcões e uma ficha
>
> Na festa da cidade, a Bia montou três balcões. No primeiro você escolhe o **tamanho** e recebe uma ficha. No segundo mostra a ficha, escolhe o **sabor** e recebe outra. No terceiro escolhe a **cobertura**, e aí sai o sundae. Cada ficha **lembra** as escolhas anteriores. E quem está com a ficha "grande de uva" pode tirar cópias dela e pedir dez coberturas diferentes.

```animacao
tres-balcoes-e-uma-ficha-js
```

## A mesma conta, de dois jeitos

```js curry.js
const montar = (tamanho, sabor, cobertura) => `${tamanho} de ${sabor} com ${cobertura}`

const montarAosPoucos = (tamanho) => (sabor) => (cobertura) =>
  `${tamanho} de ${sabor} com ${cobertura}`

console.log(montar('grande', 'uva', 'calda'))
console.log(montarAosPoucos('grande')('uva')('calda'))
```

O resultado:

```text saída
grande de uva com calda
grande de uva com calda
```

Leia as setas da esquerda para a direita: "recebe o tamanho e devolve uma função que recebe o sabor, que devolve uma função que recebe a cobertura". Por isso a chamada tem **três pares de parênteses**.

## Parar no meio é o que interessa

Se você chamar só a primeira etapa, fica com uma função nas mãos:

```js etapas.js
const montar = (tamanho) => (sabor) => (cobertura) => `${tamanho} de ${sabor} com ${cobertura}`

const grande = montar('grande')
const grandeDeUva = grande('uva')

console.log(typeof grande, typeof grandeDeUva)
console.log(grandeDeUva('calda'))
console.log(grandeDeUva('granola'))
```

O resultado:

```text saída
function function
grande de uva com calda
grande de uva com granola
```

`grandeDeUva` é a ficha. O tamanho e o sabor ficaram guardados dentro dela por uma [closure](/conceitos/escopo-e-closures).

## Onde isso ajuda de verdade

`map` e `filter` chamam a sua função com **um** item por vez. Uma função com currying já chega preparada:

```js desconto.js
const comDesconto = (porcento) => (preco) => preco * (1 - porcento / 100)
const maisCaroQue = (limite) => (preco) => preco > limite

const precos = [10, 20, 40]

console.log(precos.map(comDesconto(10)))
console.log(precos.map(comDesconto(50)))
console.log(precos.filter(maisCaroQue(15)))
```

O resultado:

```text saída
[ 9, 18, 36 ]
[ 5, 10, 20 ]
[ 20, 40 ]
```

`precos.map(comDesconto(10))` se lê quase como uma frase. A configuração veio primeiro, e o dado, por último.

## Uma função que aplica o currying por você

Toda função sabe quantos argumentos declarou: é a propriedade `length`. Com ela dá para transformar uma função comum:

```js automatico.js
const curry = (f) =>
  function etapa(...recebidos) {
    return recebidos.length >= f.length
      ? f(...recebidos)
      : (...novos) => etapa(...recebidos, ...novos)
  }

const total = curry((bolas, preco, taxa) => bolas * preco + taxa)

console.log(total(2)(8)(1))
console.log(total(2, 8)(1))
console.log(total(2)(8, 1))
```

O resultado:

```text saída
17
17
17
```

Ela vai juntando o que chega. Só quando a conta fecha é que chama a função original. Bibliotecas como Lodash e Ramda trazem uma versão pronta.

| | Função comum | Com currying |
| --- | --- | --- |
| Chamada | `f(a, b, c)` | `f(a)(b)(c)` |
| Faltou argumento | Vira `undefined` | Devolve uma função |
| Criar uma versão especializada | Escrever outra função | Chamar com o começo |
| Combina com `map` e `filter` | Precisa de uma seta em volta | Direto |

> [!nao] Não precisa em todo lugar
>
> Em código do dia a dia, `f(a, b)` é mais claro. Use currying quando você realmente vai **reaproveitar** uma etapa do meio.

> [!atencao] Esquecer uma etapa não dá erro
>
> `montar('grande')('uva')` devolve uma função, e não um sundae. Se aparecer `[Function (anonymous)]` ou um pedaço de código no lugar do resultado, faltou um par de parênteses. E o `curry` automático se engana com parâmetros padrão: `((a, b = 1) => a + b).length` é `1`, porque `length` só conta até o primeiro valor padrão.
