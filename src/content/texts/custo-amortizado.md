> [!definicao]
>
> **Custo amortizado** é a conta total de uma **sequência** de operações dividida pelo número delas. Serve para operações que são quase sempre baratas e, de vez em quando, caras.

> [!analogia] A mudança de freezer
>
> A Bia guarda um pote por dia, e leva um minuto. Quando o freezer enche, ela compra um com o **dobro** do tamanho e passa uma tarde mudando tudo. Foi caro? Naquele dia, sim. Mas a próxima mudança só virá depois de muitos potes, e quanto maior o freezer, mais ela demora. Dividindo as tardes pelos dias, dá uns poucos minutos por pote. Sempre.

```animacao
mudanca-de-freezer-js
```

## Uma lista que cresce

Por dentro, uma lista ocupa um bloco de memória de tamanho fixo. Quando enche, é preciso um bloco maior e **copiar tudo**. Vamos contar as cópias:

```js dobrar.js
class Lista {
  #bloco = new Array(1)
  #tamanho = 0
  copias = 0

  push(valor) {
    if (this.#tamanho === this.#bloco.length) {
      const maior = new Array(this.#bloco.length * 2)
      for (let i = 0; i < this.#tamanho; i++) {
        maior[i] = this.#bloco[i]
        this.copias++
      }
      console.log(`  encheu com ${this.#tamanho}: copiou ${this.#tamanho}`)
      this.#bloco = maior
    }
    this.#bloco[this.#tamanho++] = valor
  }
}

const l = new Lista()
for (let i = 1; i <= 20; i++) l.push(i)
console.log('20 pushes,', l.copias, 'cópias no total')
```

O resultado:

```text saída
  encheu com 1: copiou 1
  encheu com 2: copiou 2
  encheu com 4: copiou 4
  encheu com 8: copiou 8
  encheu com 16: copiou 16
20 pushes, 31 cópias no total
```

O push número 17 foi caro: copiou 16. Os vizinhos dele não copiaram nada. No total, 31 cópias para 20 pushes: menos de **duas por push**.

## Por que dobrar

Se, em vez de dobrar, o bloco ganhasse dez lugares por vez, as mudanças nunca ficariam raras:

```js comparar.js
function copias(pushes, crescer) {
  let capacidade = 10
  let total = 0
  for (let n = 0; n < pushes; n++) {
    if (n === capacidade) {
      total += n
      capacidade = crescer(capacidade)
    }
  }
  return total
}

for (const n of [1000, 10_000, 100_000]) {
  const dobrando = copias(n, (c) => c * 2) / n
  const somando = copias(n, (c) => c + 10) / n
  console.log(n, '| dobrando:', dobrando.toFixed(1), 'por push | somando 10:', somando.toFixed(1), 'por push')
}
```

O resultado:

```text saída
1000 | dobrando: 1.3 por push | somando 10: 49.5 por push
10000 | dobrando: 1.0 por push | somando 10: 499.5 por push
100000 | dobrando: 1.6 por push | somando 10: 4999.5 por push
```

Dobrando, o custo por push fica **parado**, abaixo de dois: O(1) amortizado. Somando dez, ele cresce junto com a lista: O(n).

O multiplicador não precisa ser 2. O V8, motor do Node.js e do Chrome, cresce cerca de uma vez e meia, e o raciocínio é o mesmo.

## Três médias que se confundem

| Nome | Quer dizer |
| --- | --- |
| Pior caso | A operação mais azarada de todas |
| Caso médio | A média entre entradas possíveis, contando com a sorte |
| Amortizado | A média dentro de uma sequência, **garantida**, sem sorte |

## Onde mais aparece

- `Map` e `Set`, que se reorganizam quando enchem.
- Filas feitas com dois arrays, que despejam um no outro de vez em quando.
- Juntar escritas em memória e gravar no disco de uma vez.

> [!nao] Quando a média não serve
>
> Em um jogo, 59 quadros rápidos e um travado são percebidos por todos. Nesses casos, reserve o espaço antes, ou distribua a mudança em pedacinhos.

> [!atencao] Amortizado não é por chamada
>
> Dizer que `push` é O(1) amortizado não promete que **este** push será rápido. Promete que mil pushes custarão algo próximo de mil passos.
