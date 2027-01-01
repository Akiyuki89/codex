> [!definicao]
>
> Uma **árvore de segmentos** guarda **resumos prontos** de trechos da lista. O topo resume tudo. Cada filho resume metade do pai. As folhas são os próprios números. Para responder sobre um trecho qualquer, juntam-se **poucos** desses resumos.

> [!analogia] Os gerentes da rede
>
> A dona da rede tem dois gerentes, cada um com dois supervisores, cada um com duas lojas. Cada pessoa sabe o **total do que está abaixo dela**. Quer a soma das quatro primeiras lojas? Uma pergunta ao primeiro gerente. Uma loja vendeu mais? Ela avisa o supervisor, ele avisa o gerente, que avisa a dona. **Três avisos**, e os outros seguem dormindo.

```animacao
gerentes-da-rede-js
```

## Por que não a soma de prefixos

Com a [soma de prefixos](/conceitos/soma-de-prefixos), perguntar é O(1). Mudar um número obriga a refazer todos os acumulados seguintes: O(n). Se perguntas e mudanças se alternam, é preciso um meio-termo.

## O código

Como no [heap](/conceitos/heap-binario), a árvore mora em uma lista. As folhas ocupam a segunda metade, e o pai de `i` é `i / 2`:

```js segmentos.js
export class Segmentos {
  constructor(valores, juntar = (a, b) => a + b, neutro = 0) {
    this.n = valores.length
    this.juntar = juntar
    this.neutro = neutro
    this.t = new Array(2 * this.n).fill(neutro)
    valores.forEach((v, i) => (this.t[this.n + i] = v))
    for (let i = this.n - 1; i > 0; i--) this.t[i] = juntar(this.t[2 * i], this.t[2 * i + 1])
  }

  mudar(i, valor) {
    let no = this.n + i
    this.t[no] = valor
    let avisos = 0
    while ((no >>= 1) > 0) {
      this.t[no] = this.juntar(this.t[2 * no], this.t[2 * no + 1])
      avisos++
    }
    return avisos
  }

  entre(de, ate) {
    let esq = this.neutro
    let dir = this.neutro
    let a = this.n + de
    let b = this.n + ate + 1
    for (; a < b; a >>= 1, b >>= 1) {
      if (a & 1) esq = this.juntar(esq, this.t[a++])
      if (b & 1) dir = this.juntar(this.t[--b], dir)
    }
    return this.juntar(esq, dir)
  }
}
```

```js usar.js
import { Segmentos } from './segmentos.js'

const vendas = [5, 8, 3, 9, 2, 7, 4, 6]
const soma = new Segmentos(vendas)

console.log('topo:', soma.t[1], '| metades:', soma.t[2], soma.t[3])
console.log('lojas 1 a 5:', soma.entre(1, 5))
console.log('a loja 2 vendeu 10. Avisos:', soma.mudar(2, 10))
console.log('lojas 1 a 5:', soma.entre(1, 5), '| topo:', soma.t[1])

const maior = new Segmentos(vendas, Math.max, -Infinity)
console.log('maior entre 4 e 7:', maior.entre(4, 7))
```

O resultado:

```text saída
topo: 44 | metades: 25 19
lojas 1 a 5: 29
a loja 2 vendeu 10. Avisos: 3
lojas 1 a 5: 36 | topo: 51
maior entre 4 e 7: 7
```

Com uma linha diferente, a mesma árvore responde o **maior** do trecho. Serve para qualquer conta que se possa juntar em pedaços: soma, menor, maior, maior divisor comum.

## Como a pergunta é montada

```text
                     44
             25             19
          13    12        9     10
         5  8  3  9     2  7   4  6
loja     0  1  2  3     4  5   6  7

lojas 1 a 5  =  8 (loja 1)  +  12 (lojas 2 e 3)  +  9 (lojas 4 e 5)  =  29
```

Três nós no lugar de cinco números. Em uma lista de um milhão, um trecho qualquer se monta com **umas quarenta** peças no máximo.

| | Perguntar | Mudar | Montar |
| --- | --- | --- | --- |
| Somar o trecho na hora | O(n) | O(1) | Nada |
| Soma de prefixos | O(1) | O(n) | O(n) |
| Árvore de segmentos | O(log n) | O(log n) | O(n) |

```ramos
Qual usar?
Os números não mudam -> soma de prefixos
Mudam, e a lista é curta -> some na hora
Mudam, a lista é grande e há muitas perguntas -> árvore de segmentos
```

É uma estrutura de competições de programação, placares ao vivo e editores de texto que precisam achar a linha 50 mil em um arquivo que muda a cada tecla.

> [!atencao] Nem toda conta serve
>
> A **média** de dois pedaços não é a média das médias, se os tamanhos são diferentes. Guarde soma e quantidade, e divida no fim. E a mediana do todo não sai das medianas dos pedaços.
