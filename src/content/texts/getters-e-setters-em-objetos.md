> [!definicao]
>
> **Getter** é uma função que parece propriedade: roda quando você **lê**. **Setter** roda quando você **atribui**. Quem usa escreve `caixa.total`, sem parênteses, e não percebe a diferença.

> [!analogia] O termômetro na parede
>
> Você olha o termômetro e vê 23 graus. Ninguém **escreveu** 23 lá: ele **mede** na hora em que você olha. O getter é assim. E o botão do ar-condicionado, quando você pede 5 graus, não aceita e para em 16. É o setter conferindo.

```animacao
termometro-na-parede-js
```

## Ler o que é calculado

```js get.js
const pedido = {
  itens: [8, 9],
  get total() {
    return this.itens.reduce((a, b) => a + b, 0)
  },
}

console.log(pedido.total)
pedido.itens.push(5)
console.log(pedido.total)
```

O resultado:

```text saída
17
22
```

O total nunca fica desatualizado, porque não está guardado em lugar nenhum: é calculado a cada leitura.

## Conferir o que entra

```js set.js
const ar = {
  _graus: 23,
  get graus() {
    return this._graus
  },
  set graus(valor) {
    this._graus = Math.min(30, Math.max(16, valor))
  },
}

ar.graus = 5
console.log(ar.graus)
ar.graus = 21
console.log(ar.graus)
```

O resultado:

```text saída
16
21
```

O valor de verdade mora em outro nome, `_graus`. Se o setter escrevesse em `this.graus`, chamaria **a si mesmo** sem parar:

```js infinito.js
const ruim = {
  set graus(v) {
    this.graus = v
  },
}
ruim.graus = 20
```

O resultado:

```text saída
RangeError: Maximum call stack size exceeded
```

## Só leitura

Com `get` e sem `set`, não dá para escrever:

```js leitura.mjs
const pedido = {
  get total() {
    return 17
  },
}

try {
  pedido.total = 0
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
Cannot set property total of #<Object> which has only a getter
```

## Propriedade, getter ou método?

| | Use quando |
| --- | --- |
| Propriedade comum | É só um dado |
| Getter | É rápido de calcular e parece um dado: `total`, `vazio`, `nomeCompleto` |
| Método | Demora, recebe argumentos ou **muda** alguma coisa |

> [!atencao] Ler não deve causar surpresa
>
> Ninguém espera que `pedido.total` acesse a rede, altere dados ou leve um segundo. Se faz isso, é um método com verbo no nome: `pedido.buscarTotal()`.
