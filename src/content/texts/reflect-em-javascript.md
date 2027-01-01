> [!definicao]
>
> **`Reflect`** é um objeto com treze funções. Cada uma faz uma operação que você já conhece por outra escrita: ler uma propriedade, gravar, apagar, criar com `new`. Ele existe principalmente para ser usado **dentro de um [Proxy](/conceitos/proxy-interceptar-operacoes)**, quando você quer fazer "o que aconteceria normalmente".

> [!analogia] O manual de procedimentos
>
> A recepcionista pode anotar, recusar ou mudar um pedido. Quando quer apenas **seguir o costume da casa**, ela abre o **manual de procedimentos** na página certa e faz exatamente o que está lá. Para cada situação que chega ao balcão, há uma página com o mesmo título. Assim ela não esquece nenhum detalhe que só os mais antigos conhecem.

```animacao
manual-de-procedimentos-js
```

## As mesmas operações, com outro nome

```js nomes.js
const pote = { sabor: 'uva', bolas: 3 }

console.log(pote.sabor, Reflect.get(pote, 'sabor'))
console.log('bolas' in pote, Reflect.has(pote, 'bolas'))

Reflect.set(pote, 'bolas', 5)
Reflect.deleteProperty(pote, 'sabor')
console.log(pote)

console.log(Reflect.construct(Date, [2027, 0, 10]).getFullYear())
console.log(Reflect.apply(Math.max, null, [3, 9, 4]))
```

O resultado:

```text saída
uva uva
true true
{ bolas: 5 }
2027
9
```

| Escrita comum | Com Reflect |
| --- | --- |
| `o.x` | `Reflect.get(o, 'x')` |
| `o.x = 1` | `Reflect.set(o, 'x', 1)` |
| `'x' in o` | `Reflect.has(o, 'x')` |
| `delete o.x` | `Reflect.deleteProperty(o, 'x')` |
| `new C(...args)` | `Reflect.construct(C, args)` |
| `f.apply(t, args)` | `Reflect.apply(f, t, args)` |

Fora de um Proxy, prefira a coluna da esquerda. Ela é mais curta, e todo mundo entende.

## Resposta em vez de erro

```js resposta.js
const fixo = Object.freeze({ sabor: 'uva' })

console.log(Reflect.set(fixo, 'sabor', 'coco'))
console.log(Reflect.defineProperty(fixo, 'bolas', { value: 1 }))

try {
  Object.defineProperty(fixo, 'bolas', { value: 1 })
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
false
false
Cannot define property bolas, object is not extensible
```

`Object.defineProperty` lança um erro. `Reflect.defineProperty` responde **não**. Encaixa bem nas armadilhas, que também precisam devolver `true` ou `false`.

## Por que não escrever alvo[chave]?

Dentro da armadilha `get`, as duas formas parecem iguais. A diferença aparece quando o objeto tem um **getter**, que usa `this`:

```js receptor.js
const base = {
  taxa: 2,
  get total() {
    return 10 + this.taxa
  },
}

const comColchetes = new Proxy(base, {
  get: (alvo, chave) => alvo[chave],
})
const comReflect = new Proxy(base, {
  get: (alvo, chave, receptor) => Reflect.get(alvo, chave, receptor),
})

const filialA = Object.create(comColchetes, { taxa: { value: 50 } })
const filialB = Object.create(comReflect, { taxa: { value: 50 } })

console.log('com colchetes:', filialA.total)
console.log('com Reflect:  ', filialB.total)
```

O resultado:

```text saída
com colchetes: 12
com Reflect:   60
```

As filiais **herdam** do Proxy e têm taxa própria, de 50. A conta certa é 60. Com `alvo[chave]`, o `this` do getter virou o `alvo`, e saiu a taxa da matriz. O terceiro argumento, o **receptor**, diz "quem foi mesmo que perguntou".

Em um Proxy de observação o efeito é parecido: sem o receptor, as leituras feitas **dentro** dos getters passam por fora, e você não as vê.

## Todas as chaves, mesmo

```js chaves.js
const marca = Symbol('marca')
const o = { sabor: 'uva', [marca]: 1 }
Object.defineProperty(o, 'oculta', { value: 2, enumerable: false })

console.log(Object.keys(o))
console.log(Reflect.ownKeys(o))
```

O resultado:

```text saída
[ 'sabor' ]
[ 'sabor', 'oculta', Symbol(marca) ]
```

`Reflect.ownKeys` mostra também as propriedades escondidas e as que têm um [Symbol](/conceitos/o-que-e-um-symbol) como chave. É o uso mais comum de `Reflect` fora de um Proxy.

```ramos
Preciso de Reflect?
Estou escrevendo uma armadilha de Proxy -> Sim, com o receptor
Quero todas as chaves, inclusive as escondidas -> Reflect.ownKeys
Quero ler ou gravar uma propriedade comum -> Não, use o ponto
```

> [!atencao] Um false ignorado é um erro silencioso
>
> `Reflect.set(fixo, 'sabor', 'coco')` não grava e **não reclama**: só devolve `false`. Fora de uma armadilha, confira a resposta. Dentro dela, devolva-a com `return`, para que a falha chegue a quem escreveu.
