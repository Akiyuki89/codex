> [!definicao]
>
> **Função construtora** é uma função comum usada com **`new`** para fabricar objetos. Foi o jeito de criar "classes" até 2015. Entendê-la é entender o que `class` faz por dentro.

> [!analogia] A linha de montagem
>
> Você aperta "**novo carro**". Uma plataforma **vazia** entra na linha. Alguém prende nela a **etiqueta do modelo**. Os operários **montam** as peças. No fim, o carro **sai** pela porta. O `new` é o botão que dispara os quatro passos.

```animacao
linha-de-montagem-js
```

## Um exemplo

```js construtora.js
function Pote(sabor, bolas) {
  this.sabor = sabor
  this.bolas = bolas
}

Pote.prototype.servir = function () {
  this.bolas--
  return `${this.sabor}: restam ${this.bolas}`
}

const uva = new Pote('uva', 4)
const coco = new Pote('coco', 9)

console.log(uva.servir())
console.log(coco.servir())
console.log(uva.servir === coco.servir)
```

O resultado:

```text saída
uva: restam 3
coco: restam 8
true
```

O método foi posto **uma vez**, no apoio comum.

## Os quatro passos do new

**new Pote('uva', 4)**

```fluxo
1. Cria | Nasce um objeto vazio
2. Liga | O apoio dele passa a ser Pote.prototype
3. Roda | A função executa com this sendo esse objeto
4. Devolve | O objeto pronto sai, sem precisar de return
```

Dá para escrever um `new` à mão, e funciona:

```js novo.js
function novo(Construtora, ...args) {
  const obj = Object.create(Construtora.prototype)
  const r = Construtora.apply(obj, args)
  return typeof r === 'object' && r !== null ? r : obj
}

function Pote(sabor) {
  this.sabor = sabor
}

const p = novo(Pote, 'uva')
console.log(p.sabor, p instanceof Pote)
```

O resultado:

```text saída
uva true
```

A última linha da função mostra um detalhe: se a construtora devolver um **objeto**, ele vale no lugar do novo.

## Esquecer o new

```js esquecer.js
function Pote(sabor) {
  this.sabor = sabor
}

const p = Pote('uva')
console.log(p, globalThis.sabor)
```

O resultado:

```text saída
undefined uva
```

Sem `new`, nenhum objeto nasceu, e a função escreveu no **objeto global**, onde não devia. Em classes isso não acontece: chamar sem `new` dá erro na hora.

## Ao lado da classe

```js
// antes de 2015
function Pote(sabor) { this.sabor = sabor }
Pote.prototype.servir = function () {}

// hoje
class Pote {
  constructor(sabor) { this.sabor = sabor }
  servir() {}
}
```

> [!atencao] Método dentro da função não é dividido
>
> Escrever `this.servir = function () {}` **dentro** da construtora cria uma cópia da função para cada objeto. Com milhares deles, é memória jogada fora.
