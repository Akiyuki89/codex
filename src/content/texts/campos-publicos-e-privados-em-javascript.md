> [!definicao]
>
> **Campo** é um dado declarado no corpo da classe, fora do `constructor`. Um **campo privado** começa com **`#`** e só pode ser usado **dentro** da classe. A linguagem garante isso.

> [!analogia] A vitrine e o cofre
>
> O pote tem um **rótulo** à vista: sabor e preço (campos públicos). E tem uma **gaveta trancada**: o custo e a receita (campos privados). Nem com jeitinho o cliente abre a gaveta. Ela só abre por dentro.

```animacao
rotulo-e-gaveta-js
```

## Os dois lado a lado

```js pote.js
class Pote {
  sabor = 'sem nome'
  #bolas = 10

  constructor(sabor) {
    this.sabor = sabor
  }

  servir() {
    if (this.#acabou()) return 'acabou'
    this.#bolas--
    return `restam ${this.#bolas}`
  }

  #acabou() {
    return this.#bolas === 0
  }
}

const p = new Pote('uva')
console.log(p.servir())
console.log(p)
console.log(p.bolas, Object.keys(p))
```

O resultado:

```text saída
restam 9
Pote { sabor: 'uva' }
undefined [ 'sabor' ]
```

De fora, o pote parece ter só `sabor`. Nem `Object.keys` nem o JSON revelam o resto.

## A tranca é de verdade

```js tranca.js
class Pote {
  #bolas = 10
}
const p = new Pote()
console.log(p.#bolas)
```

O resultado:

```text saída
SyntaxError: Private field '#bolas' must be declared in an enclosing class
```

O programa nem **começa**. Não é uma falha durante o uso: a linguagem recusa o texto.

> [!nao] No console do navegador
>
> As ferramentas do navegador deixam ver e digitar `p.#bolas`, para ajudar a investigar. No seu código, não.

## Um campo para cada objeto

Cada objeto recebe o seu, calculado na hora:

```js cada.js
class Carrinho {
  itens = []
}
const a = new Carrinho()
const b = new Carrinho()
a.itens.push('uva')
console.log(a.itens, b.itens)
```

O resultado:

```text saída
[ 'uva' ] []
```

## Um objeto da mesma classe pode ver

```js outro.js
class Conta {
  #saldo
  constructor(saldo) {
    this.#saldo = saldo
  }
  temMaisQue(outra) {
    return this.#saldo > outra.#saldo
  }
  static ehConta(x) {
    return #saldo in x
  }
}

console.log(new Conta(50).temMaisQue(new Conta(20)))
console.log(Conta.ehConta(new Conta(1)), Conta.ehConta({}))
```

O resultado:

```text saída
true
true false
```

A tranca é da **classe**, e não do objeto. E `#saldo in x` responde se `x` é mesmo uma conta.

| | Público | Privado `#` | `_sublinhado` |
| --- | --- | --- | --- |
| Visto de fora | Sim | Não | Sim |
| Aparece no JSON | Sim | Não | Sim |
| Classe filha enxerga | Sim | **Não** | Sim |
| Quem garante | | A linguagem | A boa vontade |

> [!atencao] Privado não é segredo
>
> O `#` protege de **engano**, e não de curiosos. No navegador, qualquer visitante lê o código-fonte. Senha e chave de acesso não podem estar lá, nem com `#`.
