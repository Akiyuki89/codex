> [!definicao]
>
> Quando o JavaScript precisa transformar um objeto em **texto**, **número** ou **JSON**, ele procura métodos com nomes combinados: `toString`, `valueOf` e `toJSON`. Se você os escreve, o objeto responde do seu jeito.

> [!analogia] O crachá
>
> Alguém pergunta "quem é você?". Sem crachá, a resposta é "**uma pessoa**", que não ajuda ninguém. Com crachá, é "Léo, do balcão". `[object Object]` é o objeto **sem crachá**.

```animacao
pessoa-sem-cracha-js
```

## Sem crachá

```js sem.js
const preco = { centavos: 850 }

console.log(`Total: ${preco}`)
console.log(preco + 1)
```

O resultado:

```text saída
Total: [object Object]
[object Object]1
```

## Com crachá

```js com.js
class Dinheiro {
  constructor(centavos) {
    this.centavos = centavos
  }
  toString() {
    return `R$ ${(this.centavos / 100).toFixed(2).replace('.', ',')}`
  }
  valueOf() {
    return this.centavos
  }
  toJSON() {
    return { centavos: this.centavos, moeda: 'BRL' }
  }
}

const a = new Dinheiro(850)
const b = new Dinheiro(900)

console.log(`Total: ${a}`)
console.log(a + b, b > a)
console.log(JSON.stringify({ item: 'uva', preco: a }))
```

O resultado:

```text saída
Total: R$ 8,50
1750 true
{"item":"uva","preco":{"centavos":850,"moeda":"BRL"}}
```

| Situação | Ele procura |
| --- | --- |
| `` `${obj}` `` ou `String(obj)` | `toString`, e depois `valueOf` |
| `obj - 1`, `obj > outro`, `obj + 1` | `valueOf`, e depois `toString` |
| `JSON.stringify(obj)` | `toJSON` |

Você já viu isso com datas: `new Date() - outraData` dá um número, porque a data tem `valueOf`. E, no JSON, ela vira texto porque tem `toJSON`.

## A armadilha do mais

```js mais.js
class Dinheiro {
  constructor(c) {
    this.c = c
  }
  toString() {
    return `R$ ${this.c}`
  }
  valueOf() {
    return this.c
  }
}

console.log('Total: ' + new Dinheiro(8))
console.log(`Total: ${new Dinheiro(8)}`)
```

O resultado:

```text saída
Total: 8
Total: R$ 8
```

O `+` prefere `valueOf`, mesmo quando há um texto do lado. Use a crase quando quer o texto.

## Uma porta só

`Symbol.toPrimitive` reúne as duas respostas. Ele recebe o que se espera: `'string'`, `'number'` ou `'default'`.

```js primitivo.js
const pote = {
  [Symbol.toPrimitive](espera) {
    return espera === 'string' ? 'pote de uva' : 12
  },
}

console.log(`${pote}`, pote * 2)
```

O resultado:

```text saída
pote de uva 24
```

> [!atencao] toJSON não é para esconder senha
>
> Ele ajuda a tirar campos ao enviar, mas basta alguém copiar o objeto com `{ ...usuario }` para o método sumir e a senha ir junto. Monte a resposta com **os campos que quer mostrar**.
