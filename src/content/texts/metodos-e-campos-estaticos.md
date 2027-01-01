> [!definicao]
>
> Um membro **estático** (`static`) é da **classe**, e não de cada objeto. Você o usa pelo nome da classe: `Pote.criarPadrao()`. Um pote específico não tem esse método.

> [!analogia] A fábrica e as peças
>
> "Quantos potes você já fez?" é uma pergunta para a **fábrica**, e não para um pote. "Quantas bolas restam?" é para **aquele pote**. `static` marca o que se pergunta à fábrica.

```animacao
pergunta-para-a-fabrica-js
```

## Um de cada

```js pote.js
class Pote {
  static criados = 0
  static CAPACIDADE = 12

  constructor(sabor) {
    this.sabor = sabor
    Pote.criados++
  }

  static vazioDe(sabor) {
    const p = new Pote(sabor)
    p.bolas = 0
    return p
  }
}

new Pote('uva')
const v = Pote.vazioDe('coco')

console.log(Pote.criados, Pote.CAPACIDADE)
console.log(v)
console.log(v.criados)
```

O resultado:

```text saída
2 12
Pote { sabor: 'coco', bolas: 0 }
undefined
```

O objeto `v` não tem `criados`. Quem tem é `Pote`.

## Você já usa vários

`Math.max`, `Array.from`, `Object.keys`, `Date.now`, `Number.isNaN`, `Promise.all`: todos são chamados pelo nome da classe, sem criar objeto.

## O melhor uso: outros jeitos de nascer

Uma classe tem **um** `constructor`. Métodos estáticos dão nome a caminhos diferentes:

```js caminhos.js
class Temperatura {
  constructor(celsius) {
    this.celsius = celsius
  }
  static deFahrenheit(f) {
    return new this(((f - 32) * 5) / 9)
  }
  static deTexto(t) {
    return new this(parseFloat(t))
  }
}

console.log(Temperatura.deFahrenheit(212).celsius)
console.log(Temperatura.deTexto('23.5 graus').celsius)
```

O resultado:

```text saída
100
23.5
```

Dentro de um método estático, `this` é a **própria classe**. Escrever `new this()` faz funcionar também nas classes filhas.

## Do objeto ou da classe?

| Pergunta | Lugar |
| --- | --- |
| Usa os dados de um objeto? | Método comum |
| Cria ou compara objetos desse tipo? | `static` |
| É um valor igual para todos? | `static` |
| Não tem nada a ver com a classe? | Uma função fora dela |

> [!atencao] Classe só de estáticos
>
> `class Utils { static somar() {} static dividir() {} }` é costume trazido de outras linguagens. Aqui, um arquivo que exporta funções faz o mesmo com menos letras, e o bundler consegue descartar o que não é usado.
