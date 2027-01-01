> [!definicao]
>
> **Converter** é transformar o texto `"19,90"` no número `19.9`, para fazer contas. **Formatar** é o caminho de volta: transformar `19.9` em `R$ 19,90`, para as pessoas lerem.

> [!analogia] O tradutor do balcão
>
> O cliente fala "dezenove e noventa". A calculadora só entende teclas. A Bia **traduz na ida** para digitar e **traduz na volta** para anunciar o total. Se o cliente disser "dezenove e uns quebrados", ela não pode inventar: precisa perguntar de novo.

```animacao
tradutor-do-balcao-js
```

## Do texto para o número

```js ida.js
console.log(Number('19.9'))
console.log(Number('19,9'))
console.log(Number('20px'))
console.log(Number(''))

console.log(parseInt('20px', 10))
console.log(parseFloat('19.9 reais'))
```

O resultado:

```text saída
19.9
NaN
NaN
0
20
19.9
```

| | `Number(texto)` | `parseInt` / `parseFloat` |
| --- | --- | --- |
| Lê | O texto inteiro | Até o primeiro sinal estranho |
| `'20px'` | `NaN` | `20` |
| `''` | `0`, cuidado | `NaN` |
| Use | Validar o que alguém digitou | Tirar o número de `'20px'` |

O `10` no `parseInt` diz "base dez". Escreva sempre, para ninguém ter dúvida.

## A vírgula brasileira

```js brasil.js
function lerValor(texto) {
  const limpo = texto.trim().replaceAll('.', '').replace(',', '.')
  const n = Number(limpo)
  return limpo === '' || Number.isNaN(n) ? null : n
}

console.log(lerValor('1.234,56'))
console.log(lerValor('19,9'))
console.log(lerValor('abacaxi'))
```

O resultado:

```text saída
1234.56
19.9
null
```

Os pontos de milhar saem, a vírgula vira ponto. Se não for número, a função devolve `null`, e quem chamou decide o que dizer à pessoa.

## Do número para o texto

```js volta.js
const total = 1234.5

console.log(total.toFixed(2))
console.log(total.toLocaleString('pt-BR'))

const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
console.log(real.format(total))

const porcento = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })
console.log(porcento.format(0.157))
```

O resultado:

```text saída
1234.50
1.234,5
R$ 1.234,50
15,7%
```

`toFixed` resolve o número de casas. O `Intl` conhece os costumes de cada país: onde vai o ponto, onde vai a vírgula, de que lado fica o símbolo.

## Outras bases

```js bases.js
console.log((255).toString(16))
console.log((5).toString(2))
console.log(parseInt('ff', 16))
```

O resultado:

```text saída
ff
101
255
```

Útil com cores: `#ff0000` são três números de 0 a 255 escritos em base 16.

> [!atencao] Converta nas bordas
>
> Transforme em número **assim que o texto entra** e em texto **só quando vai para a tela**. No meio do programa, tudo é número. Misturar os dois é a causa de metade dos `NaN` do mundo.
