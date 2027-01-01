> [!definicao]
>
> `class` é uma escrita mais confortável para algo que já existia: **funções construtoras** e **protótipos**. Saber o que há embaixo explica comportamentos que parecem mágica.

> [!analogia] O painel do carro
>
> O painel novo é digital e bonito. Embaixo, o motor é o mesmo: pedal, cabo, rodas. Para dirigir, o painel é melhor. Para entender **por que o carro não pega**, você precisa abrir o capô.

```animacao
abrir-o-capo-js
```

## Abrir o capô

```js capo.js
class Pote {
  bolas = 10
  constructor(sabor) {
    this.sabor = sabor
  }
  servir() {
    return --this.bolas
  }
  static criar() {}
}

const p = new Pote('uva')

console.log(typeof Pote)
console.log(Object.keys(p))
console.log(Object.getOwnPropertyNames(Pote.prototype))
console.log(Object.hasOwn(Pote, 'criar'))
console.log(p.servir === Pote.prototype.servir)
```

O resultado:

```text saída
function
[ 'bolas', 'sabor' ]
[ 'constructor', 'servir' ]
true
true
```

| Você escreveu | Foi parar em |
| --- | --- |
| `bolas = 10` | Em **cada** objeto |
| `this.sabor = …` | Em cada objeto |
| `servir() {}` | Em `Pote.prototype`, um para todos |
| `static criar() {}` | Na própria `Pote` |

## Os dois fios do extends

```js fios.js
class A {
  static ola() {
    return 'oi da classe'
  }
}
class B extends A {}

console.log(Object.getPrototypeOf(B.prototype) === A.prototype)
console.log(Object.getPrototypeOf(B) === A)
console.log(B.ola())
```

O resultado:

```text saída
true
true
oi da classe
```

Um fio liga os **objetos** de B aos métodos de A. O outro liga a **classe** B à classe A, e por isso os estáticos também são herdados.

## Não é só enfeite

| | Função construtora | `class` |
| --- | --- | --- |
| Chamar sem `new` | Roda e faz estrago | **Erro** |
| Usar antes de escrever | Funciona | **Erro** |
| Modo estrito | Só se pedir | Sempre |
| Métodos aparecem no `for...in` | Sim | Não |
| Campos `#privados` | Não há | Há |
| Herdar de `Array` e `Error` | Cheio de problemas | Funciona |

## Uma pegadinha explicada

A seta como campo prende o `this`, e agora dá para ver o preço:

```js seta.js
class Botao {
  texto = 'ok'
  metodo() {
    return this.texto
  }
  seta = () => this.texto
}

const a = new Botao()
const b = new Botao()
const { seta } = a

console.log(seta())
console.log(a.metodo === b.metodo, a.seta === b.seta)
```

O resultado:

```text saída
ok
true false
```

A `seta` pode ser entregue solta a um botão sem perder o dono. Em troca, **cada objeto** carrega a sua cópia, e ela não está no protótipo: uma classe filha não consegue chamá-la com `super`.

> [!atencao] A ordem de montagem
>
> Os campos da mãe são criados, o `constructor` da mãe roda, e **só depois** nascem os campos da filha. Se o construtor da mãe chama um método que a filha reescreveu usando um campo dela, o campo ainda é `undefined`.
