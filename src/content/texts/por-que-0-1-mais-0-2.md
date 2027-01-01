> [!definicao]
>
> Números quebrados no computador seguem um padrão chamado **ponto flutuante** (IEEE 754), feito em base 2. Alguns decimais comuns, como 0,1, **não têm forma exata** nessa base e são guardados com um arredondamento.

> [!analogia] A receita de um terço
>
> Peça à Bia para anotar **um terço** em números: 0,333333… Uma hora acaba o papel, e ela para. Três desses "um terço" somam 0,999999, não 1. Ela não errou a conta: o **papel é que não comporta** o número. Para o computador, 0,1 é esse um terço.

```animacao
um-terco-no-papel-js
```

## Veja acontecer

```js soma.js
console.log(0.1 + 0.2)
console.log(0.1 + 0.2 === 0.3)
console.log((0.1).toFixed(25))
```

O resultado:

```text saída
0.30000000000000004
false
0.1000000000000000055511151
```

A terceira linha mostra o que está guardado de verdade quando você escreve `0.1`. Não é defeito do JavaScript: Python, Java e C fazem igual.

## No caixa, isso vira problema

```js caixa.js
let total = 0
for (let i = 0; i < 10; i++) {
  total = total + 0.1
}

console.log(total)
console.log(total === 1 ? 'Conta fechada' : 'Falta dinheiro!')
```

O resultado:

```text saída
0.9999999999999999
Falta dinheiro!
```

## A cura para dinheiro: centavos

Inteiros **são exatos**. Guarde 1990, não 19.90, e divida por 100 só na hora de mostrar:

```js centavos.js
const casquinha = 1990
const cobertura = 10

const total = casquinha * 3 + cobertura
console.log(total)

const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
console.log(real.format(total / 100))
```

O resultado:

```text saída
5980
R$ 59,80
```

## A cura para comparar medidas

Peso, distância e posição na tela não cabem em centavos. Ali, pergunte se os dois são **quase iguais**:

```js quase.js
const quaseIgual = (a, b) => Math.abs(a - b) < 0.000001
console.log(quaseIgual(0.1 + 0.2, 0.3))
```

O resultado:

```text saída
true
```

| Situação | O que fazer |
| --- | --- |
| Dinheiro | Inteiros, em centavos |
| Mostrar na tela | `Intl.NumberFormat` |
| Comparar medidas | Diferença menor que um limite |
| Juros, câmbio, muitas casas | Biblioteca de decimais, como decimal.js |

> [!atencao] toFixed devolve texto e também herda o erro
>
> `(1.005).toFixed(2)` responde `"1.00"`, porque o número guardado é um fio menor que 1,005. E o resultado vem entre aspas: some com outro e os dois se colam.
