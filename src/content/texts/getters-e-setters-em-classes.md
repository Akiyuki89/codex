> [!definicao]
>
> Em classes, `get` e `set` funcionam como em objetos: parecem propriedades e são funções. Aqui eles ganham um parceiro, o campo `#privado`, e juntos formam a **porta com porteiro**.

> [!analogia] O relógio da estação
>
> O relógio da estação mostra a hora a todos, atrás de um vidro. Ninguém estende a mão e gira o ponteiro. Para acertar, é preciso a **chave do funcionário**, e ele confere se a hora pedida existe. Ver é livre; mudar tem regra.

```animacao
relogio-da-estacao-js
```

## Ver sim, mexer não

```js ver.mjs
class Pedido {
  #itens = []

  adicionar(item) {
    this.#itens.push(item)
  }

  get total() {
    return this.#itens.reduce((s, i) => s + i.preco, 0)
  }

  get vazio() {
    return this.#itens.length === 0
  }
}

const p = new Pedido()
console.log(p.vazio)
p.adicionar({ sabor: 'uva', preco: 8 })
console.log(p.total, p.vazio)

try {
  p.total = 0
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
true
8 false
Cannot set property total of #<Pedido> which has only a getter
```

## Conferir na entrada

```js entrada.js
class Produto {
  #preco

  constructor(preco) {
    this.preco = preco
  }

  get preco() {
    return this.#preco
  }

  set preco(valor) {
    if (!Number.isFinite(valor) || valor < 0) {
      throw new RangeError(`Preço inválido: ${valor}`)
    }
    this.#preco = valor
  }
}

const p = new Produto(8)
p.preco = 9
console.log(p.preco)

for (const ruim of [-1, 'dez']) {
  try {
    p.preco = ruim
  } catch (erro) {
    console.log(erro.message)
  }
}
console.log(p.preco)
```

O resultado:

```text saída
9
Preço inválido: -1
Preço inválido: dez
9
```

O `constructor` escreve em `this.preco`, **sem** o `#`, de propósito: assim o valor inicial também passa pela conferência.

## Não aparecem no JSON

```js json.js
class Caixa {
  #total = 50
  get total() {
    return this.#total
  }
}
console.log(JSON.stringify(new Caixa()))

class Caixa2 extends Caixa {
  toJSON() {
    return { total: this.total }
  }
}
console.log(JSON.stringify(new Caixa2()))
```

O resultado:

```text saída
{}
{"total":50}
```

O `get` mora no protótipo, e o JSON só leva o que é próprio do objeto. Se ele precisa viajar, escreva `toJSON`.

## Não faça por hábito

```js
// não traz nada
get nome() { return this._nome }
set nome(v) { this._nome = v }

// o mesmo, com uma linha
nome
```

Em JavaScript, você pode começar com um campo comum e, **no dia em que precisar de uma regra**, trocá-lo por `get` e `set`. Quem usa continua escrevendo `obj.nome` e não percebe.

> [!atencao] Redefinir só um dos dois
>
> Se a classe mãe tem `get` e `set` e a filha escreve só o `get`, o `set` **some** na filha. Reescreva os dois: `set preco(v) { super.preco = v }`.
