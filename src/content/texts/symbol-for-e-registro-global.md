> [!definicao]
>
> `Symbol('x')` cria um símbolo novo a cada chamada. **`Symbol.for('x')`** procura em um **registro global**: se já existe um com esse nome, devolve **ele**; se não, cria, guarda e devolve. Assim, partes do programa que não se conhecem chegam ao mesmo símbolo.

> [!analogia] O cartório
>
> Um apelido você inventa em casa, e pode haver mil iguais na cidade. Um nome **registrado em cartório** é diferente: quem chega com "Sorveteria da Bia" recebe a **mesma ficha**, não importa em que balcão perguntou. Por isso o cartório pede um nome bem específico. Registrar só "Sorveteria" daria briga.

```animacao
registro-no-cartorio-js
```

## Os dois, lado a lado

```js dois.js
console.log(Symbol('pote') === Symbol('pote'))
console.log(Symbol.for('pote') === Symbol.for('pote'))
console.log(Symbol.for('pote') === Symbol('pote'))
```

O resultado:

```text saída
false
true
false
```

## Do símbolo para o nome

```js volta.js
const registrado = Symbol.for('bia.pote')
const solto = Symbol('bia.pote')

console.log(Symbol.keyFor(registrado))
console.log(Symbol.keyFor(solto))
console.log(Symbol.keyFor(Symbol.iterator))
```

O resultado:

```text saída
bia.pote
undefined
undefined
```

`keyFor` só conhece quem passou pelo cartório. Os Symbols que vêm com a linguagem, como `Symbol.iterator`, **não estão** nele.

## Para que serve

Imagine que a mesma biblioteca foi instalada **duas vezes**, em versões diferentes. Cada cópia tem a sua classe `Pote`. Um objeto feito por uma não passa no `instanceof` da outra. Com um símbolo registrado, as duas se reconhecem:

```js copias.js
function carregarBiblioteca(versao) {
  const MARCA = Symbol.for('sorveteria-da-bia.pote')
  class Pote {
    [MARCA] = versao
  }
  return { Pote, ehPote: (x) => x?.[MARCA] !== undefined }
}

const v1 = carregarBiblioteca(1)
const v2 = carregarBiblioteca(2)
const pote = new v1.Pote()

console.log('instanceof:', pote instanceof v2.Pote)
console.log('pela marca:', v2.ehPote(pote))
```

O resultado:

```text saída
instanceof: false
pela marca: true
```

O React marca os seus elementos com um símbolo assim. Há um ganho de segurança: um JSON vindo de fora **não consegue** conter um Symbol, e por isso não se passa por um elemento de verdade.

O registro vale também entre [realms](/conceitos/realms-em-javascript), como a página e um `iframe` dentro dela.

| | `Symbol('x')` | `Symbol.for('x')` |
| --- | --- | --- |
| A cada chamada | Um novo | O mesmo |
| Quem alcança | Só quem recebeu a variável | Quem souber o nome |
| `Symbol.keyFor` | `undefined` | `'x'` |
| Risco de colisão | Nenhum | Se dois usarem o mesmo nome |
| Serve de chave em `WeakMap` | Sim | Não |

## Por que não em WeakMap

```js weakmap.js
const mapa = new WeakMap()
mapa.set(Symbol('solto'), 1)
console.log('o solto entrou')

try {
  mapa.set(Symbol.for('registrado'), 1)
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
o solto entrou
Invalid value used as weak map key
```

O `WeakMap` apaga a linha quando ninguém mais pode usar a chave. Um símbolo registrado pode ser pedido de novo a **qualquer momento**, pelo nome. Ele nunca fica sem dono.

```ramos
Qual criar?
Só o meu arquivo usa -> Symbol
Exporto a constante para quem precisa -> Symbol
Precisa ser reconhecido entre cópias, pacotes ou iframes -> Symbol.for com prefixo
```

> [!atencao] Nome curto é convite a colisão
>
> `Symbol.for('id')` pode ser o mesmo que o de outro pacote, e vocês gravariam na mesma propriedade. Use o nome do seu projeto na frente: `Symbol.for('sorveteria-da-bia.id')`.
