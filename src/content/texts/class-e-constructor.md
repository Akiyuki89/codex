> [!definicao]
>
> **`class`** descreve um tipo de objeto. O **`constructor`** é a função especial que roda quando um objeto nasce e recebe o que foi passado no `new`.

> [!analogia] A ficha de cadastro
>
> Todo cliente novo preenche a **mesma ficha**: nome e telefone. A ficha em branco é a classe. O momento de preencher é o `constructor`. Cada ficha preenchida é um objeto. Rasgar a ficha do Léo não afeta a da Ana.

```animacao
ficha-de-cadastro-js
```

## A primeira classe

```js cliente.js
class Cliente {
  constructor(nome, telefone) {
    this.nome = nome
    this.telefone = telefone
    this.pontos = 0
  }

  comprar(valor) {
    this.pontos += Math.floor(valor / 10)
    return this.pontos
  }
}

const leo = new Cliente('Léo', '98888-7777')
const ana = new Cliente('Ana', '97777-6666')

leo.comprar(35)
console.log(leo)
console.log(ana.pontos)
```

O resultado:

```text saída
Cliente { nome: 'Léo', telefone: '98888-7777', pontos: 3 }
0
```

| Pedaço | Faz |
| --- | --- |
| `class Cliente` | Dá nome ao molde, com maiúscula |
| `constructor(...)` | Prepara o objeto que está nascendo |
| `this.nome = nome` | Guarda no objeto o que foi recebido |
| `comprar(valor) { }` | Um método, sem `function` e sem vírgula |
| `new Cliente(...)` | Cria um objeto |

## Nascer já certo

O `constructor` é o melhor lugar para recusar dados ruins. Assim, **não existe** um cliente inválido no programa:

```js valida.js
class Cliente {
  constructor(nome) {
    if (!nome?.trim()) throw new TypeError('Cliente precisa de nome')
    this.nome = nome.trim()
  }
}

console.log(new Cliente('  Léo ').nome)
try {
  new Cliente('')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
Léo
Cliente precisa de nome
```

## Três regras que pegam

```js regras.js
class Pote {}

try {
  Pote()
} catch (erro) {
  console.log(erro.message)
}

try {
  new Caixa()
} catch (erro) {
  console.log(erro.message)
}
class Caixa {}

console.log(typeof Pote)
```

O resultado:

```text saída
Class constructor Pote cannot be invoked without 'new'
Cannot access 'Caixa' before initialization
function
```

1. Classe só se usa com `new`.
2. Ela não pode ser usada **antes** da linha em que aparece, ao contrário de uma `function`.
3. Por dentro, ela é uma função.

## Com muitos dados, receba um objeto

`new Cliente('Léo', null, null, true)` não diz nada a quem lê. Prefira nomes:

```js
class Cliente {
  constructor({ nome, telefone = null, aceitaAvisos = false }) {
    Object.assign(this, { nome, telefone, aceitaAvisos })
  }
}

new Cliente({ nome: 'Léo', aceitaAvisos: true })
```

> [!atencao] constructor não espera
>
> Ele não pode ser `async`. Se o objeto depende de dados da rede, busque antes e entregue pronto: `Cliente.carregar(id)`, um método estático que faz o `await` e só então dá o `new`.
